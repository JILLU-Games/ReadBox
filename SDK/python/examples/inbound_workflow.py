"""Opt-in inbound workflow; never sends mail, opens links or prints bodies."""
import argparse

from ReadBox import ReadBoxClient, extract_otp, extract_links


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", action="store_true")
    target = parser.add_mutually_exclusive_group()
    target.add_argument("--mailbox")
    target.add_argument("--create", action="store_true", help="Explicitly create one mailbox")
    parser.add_argument("--domain")
    parser.add_argument("--local-part")
    parser.add_argument("--idempotency-key", help="Persist this non-secret key and input before creating")
    parser.add_argument("--sender")
    parser.add_argument("--subject")
    args = parser.parse_args(argv)
    if not args.live:
        print("Offline: no API request. Use --live only with an authorized server.")
        return 0
    if args.create:
        if not all((args.domain, args.local_part, args.idempotency_key)):
            parser.error("--create requires --domain, --local-part and --idempotency-key")
    elif not args.mailbox or any((args.domain, args.local_part, args.idempotency_key)):
        parser.error("Specify --mailbox or explicit --create with all creation inputs")
    with ReadBoxClient() as client:
        mailbox_uuid = args.mailbox
        if args.create:
            result = client.mailboxes.create(args.domain, args.local_part, idempotency_key=args.idempotency_key)
            mailbox_uuid = result.mailbox.uuid
        known = {item.uuid for item in client.messages.list_all(mailbox_uuid)}
        print("Ready for external delivery; polling is bounded.")
        item = client.messages.wait_for_email(mailbox_uuid, exclude_uuids=known,
                                              sender=args.sender, subject_contains=args.subject)
        detail = client.messages.get(mailbox_uuid, item.uuid)
        print("Message received; OTP candidate present:", extract_otp(detail.text_body) is not None)
        print("Untrusted link candidate count:", len(extract_links(detail.sanitized_html_body)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
