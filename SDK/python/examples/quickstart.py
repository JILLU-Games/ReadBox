"""Read-only authorized API example; inert without explicit --live."""
import argparse

from ReadBox import ReadBoxClient


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", action="store_true", help="Use your authorized environment configuration")
    args = parser.parse_args(argv)
    if not args.live:
        print("Offline: no API request. Use --live only with an authorized server.")
        return 0
    with ReadBoxClient() as client:
        domains = client.domains.list()
        mailboxes = client.mailboxes.list()
        usage = client.usage.get()
        print("Approved domains:", len(domains))
        print("Mailbox total:", mailboxes.total_count)
        print("Daily creates remaining:", usage.remaining)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
