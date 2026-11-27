import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const engine = readFileSync("deployment/operations/compose_recovery.py", "utf8");
const rehearsal = readFileSync("deployment/operations/tests/r05-rehearsal.sh", "utf8");
test("restore compatibility is allowlisted and non-cascading", () => {
  const tables = engine.match(/API_TABLES = frozenset\(\(([\s\S]*?)\)\)/)?.[1];
  assert.ok(tables);
  assert.deepEqual([...tables.matchAll(/"([^"]+)"/g)].map(m => m[1]).sort(), [
    "api_access_grants", "api_access_requests", "api_create_operations", "api_domain_grants", "api_keys", "api_rate_buckets", "api_usage_days",
  ]);
  assert.match(engine, /pg_restore", "--list"/);
  assert.match(engine, /tables == data == API_TABLES/);
  assert.match(engine, /"BEGIN; DROP TABLE " \+/);
  assert.doesNotMatch(engine, /DROP TABLE[^"\n]*CASCADE/);
  assert.match(engine, /"--single-transaction", "--no-owner"/);
});
test("intentional restore invalidates before resume, rollback does not invalidate", () => {
  const restore = engine.split("def restore(args:")[1].split("def main(")[0];
  assert.ok(restore.indexOf("encrypt(before") < restore.indexOf("apply_snapshot(args, target"));
  assert.ok(restore.indexOf("restart_allowed[0] = False") < restore.indexOf("apply_snapshot(args, target"));
  assert.ok(restore.indexOf("invalidate_restored_api(args)") < restore.indexOf("restart_allowed[0] = True"));
  assert.equal(restore.match(/invalidate_restored_api\(args\)/g).length, 1);
  assert.match(restore, /apply_snapshot\(args, before, validate_snapshot\(before, args\), allow_test_failure=False\)/);
  assert.match(engine, /WHERE revoked_at IS NULL/);
  assert.match(engine, /WHERE status='active'/);
  assert.match(engine, /if restart_allowed is not None and not restart_allowed\[0\]:/);
  for (const marker of ["R05_TAMPER_NO_MUTATION_PASS", "EMAIL_API_02_NEW_ARCHIVE_RESTORE_PASS", "EMAIL_API_02_INVALIDATION_FAILURE_ROLLBACK_PASS", "EMAIL_API_02_LEGACY_ROLLBACK_EXACT_PASS", "EMAIL_API_02_LEGACY_ARCHIVE_ADDITIVE_REPLAY_PASS", "EMAIL_API_02_UNPROVEN_ROLLBACK_FAIL_CLOSED_PASS"]) assert.ok(rehearsal.includes(marker));
});
