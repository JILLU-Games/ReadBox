#!/usr/bin/env bash
# R-05 disposable Compose/PostgreSQL/named-volume recovery rehearsal. NEVER VPS.
set -Eeuo pipefail
PROJECT=readboxr05-ci
ROOT="$(mktemp -d)"
chmod 0700 "$ROOT"
export READBOX_R05_DISPOSABLE=1
COMPOSE="$PWD/deployment/operations/ci-compose.yml"
RECOVERY="$PWD/deployment/operations/compose_recovery.py"
C=(docker compose -f "$COMPOSE" --project-name "$PROJECT" --profile mailserver)
cleanup(){ "${C[@]}" down -v --remove-orphans >/dev/null 2>&1 || true; rm -rf "$ROOT"; }
trap cleanup EXIT
"${C[@]}" config --quiet
docker pull ubuntu:24.04 >/dev/null
"${C[@]}" up -d --wait postgres web worker dovecot postfix
WEB="$("${C[@]}" ps -q web)"
POSTFIX="$("${C[@]}" ps -q postfix)"
test -n "$WEB" && test -n "$POSTFIX"
age-keygen -o "$ROOT/identity.txt" >/dev/null 2>&1
chmod 0600 "$ROOT/identity.txt"
RECIPIENT="$(age-keygen -y "$ROOT/identity.txt")"
R05_ARGS=(--compose-file "$COMPOSE" --project "$PROJECT" --db-user readbox --db-name readbox --recipient "$RECIPIENT")

"${C[@]}" exec -T postgres psql -v ON_ERROR_STOP=1 -U readbox -d readbox <<'SQL'
CREATE SCHEMA mailserver;
CREATE TABLE public.r05_probe(id int PRIMARY KEY,payload text NOT NULL);
CREATE TABLE mailserver.r05_probe(id int PRIMARY KEY,payload text NOT NULL);
INSERT INTO public.r05_probe VALUES (1,'BEFORE');
INSERT INTO mailserver.r05_probe VALUES (1,'MAILSERVER_BEFORE');
SQL
docker run --rm --network none --volumes-from "$WEB" busybox:1.37 sh -ec '
 mkdir -p /var/vmail/example.test/ops/Maildir/new /var/vmail/example.test/ops/Maildir/cur /var/vmail/example.test/ops/Maildir/tmp
 printf "R05_MAILDIR_ORIGINAL\n" > /var/vmail/example.test/ops/Maildir/new/r05-message
 printf "R05_ATTACHMENT_ORIGINAL\n" > /var/lib/readbox/attachments/r05-attachment
 printf "R05_MEDIA_ORIGINAL\n" > /var/lib/readbox/media/r05-media
 chown -R 1001:1001 /var/vmail /var/lib/readbox/attachments /var/lib/readbox/media
 chmod 0600 /var/vmail/example.test/ops/Maildir/new/r05-message
'
docker run --rm --network none --volumes-from "$POSTFIX" busybox:1.37 sh -ec '
 mkdir -p /var/spool/postfix/deferred
 printf "R05_QUEUE_ORIGINAL\n" > /var/spool/postfix/deferred/r05-queued
 chown -R 1001:1001 /var/spool/postfix/deferred
'
MAIL_VOLUME_PATH="$(docker volume inspect -f '{{.Mountpoint}}' "${PROJECT}_mail")"
sudo setfacl -m u:1002:r "$MAIL_VOLUME_PATH/example.test/ops/Maildir/new/r05-message"
sudo getfacl -cp "$MAIL_VOLUME_PATH/example.test/ops/Maildir/new/r05-message" | grep -q 'user:1002:r--'

python3 "$RECOVERY" backup "${R05_ARGS[@]}" --output "$ROOT/original.age" --confirm-maintenance
test "$(stat -c '%a' "$ROOT/original.age")" = 600
! grep -aq 'R05_MAILDIR_ORIGINAL' "$ROOT/original.age"
echo R05_ENCRYPTED_PRIVATE_BACKUP_PASS

"${C[@]}" exec -T postgres psql -v ON_ERROR_STOP=1 -U readbox -d readbox <<'SQL'
UPDATE public.r05_probe SET payload='CHANGED';
UPDATE mailserver.r05_probe SET payload='MAILSERVER_CHANGED';
SQL
docker run --rm --network none --volumes-from "$WEB" busybox:1.37 sh -ec '
 rm /var/vmail/example.test/ops/Maildir/new/r05-message
 printf "TRANSIENT\n" >/var/vmail/example.test/ops/Maildir/new/transient
 printf "REPLACED\n" >/var/lib/readbox/attachments/r05-attachment
'
docker run --rm --network none --volumes-from "$POSTFIX" busybox:1.37 sh -ec '
 printf "REPLACED\n" >/var/spool/postfix/deferred/r05-queued
'
python3 "$RECOVERY" restore "${R05_ARGS[@]}" --input "$ROOT/original.age" \
 --identity "$ROOT/identity.txt" --rollback-output "$ROOT/pre-restore.age" \
 --confirm-maintenance --confirm-restore
test -s "$ROOT/pre-restore.age"
test "$(stat -c '%a' "$ROOT/pre-restore.age")" = 600
test "$("${C[@]}" exec -T postgres psql -U readbox -d readbox -Atc 'SELECT payload FROM public.r05_probe' | tr -d '\r')" = BEFORE
test "$("${C[@]}" exec -T postgres psql -U readbox -d readbox -Atc 'SELECT payload FROM mailserver.r05_probe' | tr -d '\r')" = MAILSERVER_BEFORE
docker run --rm --network none --volumes-from "$WEB" busybox:1.37 sh -ec '
 test "$(cat /var/vmail/example.test/ops/Maildir/new/r05-message)" = R05_MAILDIR_ORIGINAL
 test "$(cat /var/lib/readbox/attachments/r05-attachment)" = R05_ATTACHMENT_ORIGINAL
 test "$(cat /var/lib/readbox/media/r05-media)" = R05_MEDIA_ORIGINAL
 test ! -e /var/vmail/example.test/ops/Maildir/new/transient
 test "$(stat -c %u:%g /var/vmail/example.test/ops/Maildir/new/r05-message)" = 1001:1001
'
sudo getfacl -cp "$MAIL_VOLUME_PATH/example.test/ops/Maildir/new/r05-message" | grep -q 'user:1002:r--'
docker run --rm --network none --volumes-from "$POSTFIX" busybox:1.37 sh -ec '
 test "$(cat /var/spool/postfix/deferred/r05-queued)" = R05_QUEUE_ORIGINAL
'
echo R05_DB_MAILDIR_QUEUE_UID_ACL_RESTORE_PASS

# Deliberately fail after PostgreSQL apply on a disposable '-ci' project.
"${C[@]}" exec -T postgres psql -v ON_ERROR_STOP=1 -U readbox -d readbox <<'SQL'
UPDATE public.r05_probe SET payload='ROLLBACK_PRESTATE';
UPDATE mailserver.r05_probe SET payload='ROLLBACK_MAIL_PRESTATE';
SQL
docker run --rm --network none --volumes-from "$WEB" busybox:1.37 sh -ec '
 printf "R05_BEFORE_FAILED_RESTORE\n" > /var/vmail/example.test/ops/Maildir/new/r05-message
 chown 1001:1001 /var/vmail/example.test/ops/Maildir/new/r05-message
'
if READBOX_R05_INJECT_FAILURE=1 python3 "$RECOVERY" restore "${R05_ARGS[@]}" \
 --input "$ROOT/original.age" --identity "$ROOT/identity.txt" \
 --rollback-output "$ROOT/forced-rollback.age" \
 --confirm-maintenance --confirm-restore >"$ROOT/forced-restore.log" 2>&1; then
 echo 'Injected failure was not detected' >&2; exit 1
fi
grep -Fq "R05_CI_FAILPOINT_AFTER_DATABASE_APPLY" "$ROOT/forced-restore.log"
grep -Fq "R05_AUTOMATIC_ROLLBACK_PASS" "$ROOT/forced-restore.log"
if grep -Fq "R05_CRITICAL" "$ROOT/forced-restore.log"; then
 echo 'Rollback reported critical failure' >&2; exit 1
fi
echo R05_PROVEN_POST_DATABASE_APPLY_AUTOMATIC_ROLLBACK_PASS
test -s "$ROOT/forced-rollback.age"
test "$("${C[@]}" exec -T postgres psql -U readbox -d readbox -Atc 'SELECT payload FROM public.r05_probe' | tr -d '\r')" = ROLLBACK_PRESTATE
test "$("${C[@]}" exec -T postgres psql -U readbox -d readbox -Atc 'SELECT payload FROM mailserver.r05_probe' | tr -d '\r')" = ROLLBACK_MAIL_PRESTATE
docker run --rm --network none --volumes-from "$WEB" busybox:1.37 sh -ec '
 test "$(cat /var/vmail/example.test/ops/Maildir/new/r05-message)" = R05_BEFORE_FAILED_RESTORE
'
echo R05_AUTOMATIC_ROLLBACK_DB_MAILDIR_PASS

cp "$ROOT/original.age" "$ROOT/tampered.age"
python3 - "$ROOT/tampered.age" <<'PY'
from pathlib import Path
import sys
p=Path(sys.argv[1]); b=bytearray(p.read_bytes()); b[len(b)//2]^=0x55; p.write_bytes(b)
PY
if python3 "$RECOVERY" restore "${R05_ARGS[@]}" \
 --input "$ROOT/tampered.age" --identity "$ROOT/identity.txt" \
 --rollback-output "$ROOT/corrupt-rollback.age" \
 --confirm-maintenance --confirm-restore; then
 echo 'Tampered encrypted backup was accepted' >&2; exit 1
fi
test ! -e "$ROOT/corrupt-rollback.age"
test "$("${C[@]}" exec -T postgres psql -U readbox -d readbox -Atc 'SELECT payload FROM public.r05_probe' | tr -d '\r')" = ROLLBACK_PRESTATE
echo R05_TAMPER_NO_MUTATION_PASS
test "$("${C[@]}" ps --services --status running | wc -l)" -eq 5
echo R05_DISPOSABLE_ONE_SHOT_BACKUP_RESTORE_ROLLBACK_PASS


# EMAIL-API-02: retain original R05 assertions. New cases use the exact
# additive migration on the same disposable Compose fixture.
sql(){ "${C[@]}" exec -T postgres psql -X -v ON_ERROR_STOP=1 -U readbox -d readbox "$@"; }
query(){ sql -Atc "$1" | tr -d '\r'; }
MIGRATION="$PWD/prisma/migrations/20261128000000_email_api_access/migration.sql"
# Minimal pre-API schema with FK targets and migration-ledger boundary.
sql <<'SQL'
CREATE TABLE public.users(id bigint PRIMARY KEY, username text NOT NULL);
CREATE TABLE public.domains(id bigint PRIMARY KEY, name text NOT NULL);
CREATE TABLE public._prisma_migrations(
 id varchar(36) PRIMARY KEY, checksum varchar(64) NOT NULL, finished_at timestamptz,
 migration_name varchar(255) NOT NULL, logs text, rolled_back_at timestamptz,
 started_at timestamptz NOT NULL DEFAULT now(), applied_steps_count integer NOT NULL DEFAULT 0);
INSERT INTO public.users VALUES (1,'historical-user');
INSERT INTO public.domains VALUES (1,'historical.example.test');
INSERT INTO public._prisma_migrations(id,checksum,finished_at,migration_name,applied_steps_count)
 VALUES ('historical-fixture',repeat('a',64),now(),'20261120000000_seo01_site_seo_settings',1);
SQL
python3 "$RECOVERY" backup "${R05_ARGS[@]}" --output "$ROOT/api-legacy.age" --confirm-maintenance
sql < "$MIGRATION"
sql <<'SQL'
INSERT INTO public._prisma_migrations(id,checksum,finished_at,migration_name,applied_steps_count)
 VALUES ('api-fixture',repeat('b',64),now(),'20261128000000_email_api_access',1);
INSERT INTO public.api_access_grants(id,user_id,status,daily_create_limit,max_approved_domains,requests_per_minute,updated_at)
 VALUES (1,1,'active',5,1,60,now());
INSERT INTO public.api_domain_grants VALUES(1,1);
INSERT INTO public.api_access_requests(id,user_id,requested_daily_limit,requested_domain_count,requested_domain_uuids,requested_requests_per_minute)
 VALUES ('11111111-1111-4111-8111-111111111111',1,5,1,ARRAY['11111111-1111-4111-8111-111111111111']::uuid[],60);
INSERT INTO public.api_keys(id,grant_id,user_id,digest,display_prefix,scopes,expires_at)
 VALUES ('22222222-2222-4222-8222-222222222222',1,1,repeat('c',64),'fixture-key',ARRAY['usage:read'],now()+interval '1 day');
INSERT INTO public.api_usage_days VALUES (1,CURRENT_DATE,1,2);
INSERT INTO public.api_create_operations(id,user_id,idempotency_digest,payload_digest,day,status,updated_at)
 VALUES ('33333333-3333-4333-8333-333333333333',1,repeat('d',64),repeat('e',64),CURRENT_DATE,'pending',now());
INSERT INTO public.api_rate_buckets VALUES ('user:1',now(),1,now()+interval '1 minute');
SQL
python3 "$RECOVERY" backup "${R05_ARGS[@]}" --output "$ROOT/api-active.age" --confirm-maintenance
sql -c "UPDATE public.api_keys SET revoked_at=clock_timestamp(); UPDATE public.api_access_grants SET status='revoked';"
python3 "$RECOVERY" restore "${R05_ARGS[@]}" --input "$ROOT/api-active.age" \
 --identity "$ROOT/identity.txt" --rollback-output "$ROOT/api-before-new.age" \
 --confirm-maintenance --confirm-restore
test "$(query "SELECT status FROM public.api_access_grants")" = suspended
test "$(query "SELECT count(*) FROM public.api_keys WHERE revoked_at IS NULL")" = 0
test "$(query "SELECT count(*) FROM public.api_access_requests")" = 1
test "$(query "SELECT successful || ':' || reserved FROM public.api_usage_days")" = 2:1
test "$(query "SELECT status FROM public.api_create_operations")" = pending
test "$(query "SELECT username FROM public.users")" = historical-user
test "$(query "SELECT name FROM public.domains")" = historical.example.test
echo EMAIL_API_02_NEW_ARCHIVE_RESTORE_PASS

# A trigger shared by target and rollback fixtures rejects only the target
# key's invalidation, without introducing a target-only schema object.
sql <<'SQL'
UPDATE public.api_keys SET revoked_at=NULL,display_prefix='fixture-reject';
CREATE FUNCTION public.eapi_restore_reject() RETURNS trigger LANGUAGE plpgsql AS $fixture$
BEGIN
 IF NEW.revoked_at IS NOT NULL AND OLD.display_prefix='fixture-reject' THEN
  RAISE EXCEPTION 'synthetic invalidation failure';
 END IF;
 RETURN NEW;
END; $fixture$;
CREATE TRIGGER eapi_restore_reject BEFORE UPDATE ON public.api_keys FOR EACH ROW EXECUTE FUNCTION public.eapi_restore_reject();
SQL
python3 "$RECOVERY" backup "${R05_ARGS[@]}" --output "$ROOT/api-reject.age" --confirm-maintenance
sql <<'SQL'
UPDATE public.api_access_grants SET status='active',version=7;
UPDATE public.api_keys SET revoked_at=NULL,display_prefix='fixture-key';
UPDATE public.api_usage_days SET successful=3;
SQL
api_state(){
 for table in api_access_grants api_access_requests api_keys api_domain_grants api_usage_days api_create_operations api_rate_buckets; do
  query "SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY to_jsonb(t)::text),'[]'::jsonb) FROM public.$table t"
 done
}
before_api="$(api_state)"
if python3 "$RECOVERY" restore "${R05_ARGS[@]}" --input "$ROOT/api-reject.age" \
 --identity "$ROOT/identity.txt" --rollback-output "$ROOT/api-invalidation-rollback.age" \
 --confirm-maintenance --confirm-restore >"$ROOT/api-reject.log" 2>&1; then
 echo 'Failed API invalidation was accepted' >&2; exit 1
fi
grep -Fq R05_AUTOMATIC_ROLLBACK_PASS "$ROOT/api-reject.log"
test "$(api_state)" = "$before_api"
echo EMAIL_API_02_INVALIDATION_FAILURE_ROLLBACK_PASS
# Remove the synthetic fault injector before the legacy archive cases.
sql -c 'DROP TRIGGER eapi_restore_reject ON public.api_keys; DROP FUNCTION public.eapi_restore_reject();'
before_api="$(api_state)"
if READBOX_R05_INJECT_FAILURE=1 python3 "$RECOVERY" restore "${R05_ARGS[@]}" \
 --input "$ROOT/api-legacy.age" --identity "$ROOT/identity.txt" \
 --rollback-output "$ROOT/api-legacy-rollback.age" --confirm-maintenance --confirm-restore >"$ROOT/api-legacy-fail.log" 2>&1; then
 echo 'Legacy failpoint was not detected' >&2; exit 1
fi
grep -Fq EMAIL_API_02_LEGACY_API_TABLES_REMOVED "$ROOT/api-legacy-fail.log"
grep -Fq R05_AUTOMATIC_ROLLBACK_PASS "$ROOT/api-legacy-fail.log"
test "$(api_state)" = "$before_api"
echo EMAIL_API_02_LEGACY_ROLLBACK_EXACT_PASS
python3 "$RECOVERY" restore "${R05_ARGS[@]}" --input "$ROOT/api-legacy.age" \
 --identity "$ROOT/identity.txt" --rollback-output "$ROOT/api-before-legacy.age" \
 --confirm-maintenance --confirm-restore
test "$(query "SELECT count(*) FROM pg_tables WHERE schemaname='public' AND tablename IN ('api_access_grants','api_access_requests','api_keys','api_domain_grants','api_usage_days','api_create_operations','api_rate_buckets')")" = 0
test "$(query "SELECT count(*) FROM public._prisma_migrations WHERE migration_name='20261128000000_email_api_access'")" = 0
test "$(query "SELECT username FROM public.users")" = historical-user
test "$(query "SELECT name FROM public.domains")" = historical.example.test
test "$(query "SELECT payload FROM public.r05_probe")" = ROLLBACK_PRESTATE
sql < "$MIGRATION"
test "$(query "SELECT count(*) FROM public.api_access_grants")" = 0
test "$(query "SELECT count(*) FROM public.api_keys")" = 0
test "$(query "SELECT count(*) FROM public.api_access_requests")" = 0
sql -c "INSERT INTO public._prisma_migrations(id,checksum,finished_at,migration_name,applied_steps_count) VALUES ('api-fixture',repeat('b',64),now(),'20261128000000_email_api_access',1);"
echo EMAIL_API_02_LEGACY_ARCHIVE_ADDITIVE_REPLAY_PASS
if [[ "${GITHUB_ACTIONS:-}" == true && "${GITHUB_REPOSITORY:-}" == vibtoolshq/ReadBox ]]; then
 if READBOX_R05_INJECT_FAILURE=1 READBOX_R05_INJECT_API_ROLLBACK_FAILURE=1 \
  python3 "$RECOVERY" restore "${R05_ARGS[@]}" --input "$ROOT/api-active.age" \
  --identity "$ROOT/identity.txt" --rollback-output "$ROOT/api-unproven.age" \
  --confirm-maintenance --confirm-restore >"$ROOT/api-unproven.log" 2>&1; then
  echo 'Unproven rollback was accepted' >&2; exit 1
 fi
 grep -Fq 'R05_CRITICAL: rollback failed or interrupted; API-enabled services remain stopped' "$ROOT/api-unproven.log"
 test "$( "${C[@]}" ps --services --status running )" = postgres
 test -s "$ROOT/api-unproven.age"
 echo EMAIL_API_02_UNPROVEN_ROLLBACK_FAIL_CLOSED_PASS
fi
