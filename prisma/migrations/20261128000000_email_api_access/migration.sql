-- EMAIL-API-01: strictly additive, default-deny, no existing data mutation.
CREATE TABLE "api_access_grants" (
  "id" BIGSERIAL PRIMARY KEY,
  "user_id" BIGINT NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "status" VARCHAR(16) NOT NULL DEFAULT 'suspended' CHECK ("status" IN ('active','suspended','revoked')),
  "daily_create_limit" INTEGER NOT NULL CHECK ("daily_create_limit" BETWEEN 0 AND 10000),
  "max_approved_domains" INTEGER NOT NULL CHECK ("max_approved_domains" BETWEEN 0 AND 500),
  "requests_per_minute" INTEGER NOT NULL CHECK ("requests_per_minute" BETWEEN 1 AND 600),
  "version" INTEGER NOT NULL DEFAULT 1 CHECK ("version" > 0),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  UNIQUE ("id","user_id")
);
CREATE TABLE "api_access_requests" (
  "id" UUID PRIMARY KEY,
  "user_id" BIGINT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "status" VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending','approved','denied')),
  "requested_daily_limit" INTEGER NOT NULL CHECK ("requested_daily_limit" BETWEEN 1 AND 10000),
  "requested_domain_count" INTEGER NOT NULL CHECK ("requested_domain_count" BETWEEN 1 AND 500),
  "requested_domain_uuids" UUID[] NOT NULL,
  "requested_requests_per_minute" INTEGER NOT NULL CHECK ("requested_requests_per_minute" BETWEEN 1 AND 600),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "decided_at" TIMESTAMPTZ(6),
  "decided_by_id" BIGINT,
  "decided_by_source" VARCHAR(16),
  CHECK (cardinality("requested_domain_uuids") <= "requested_domain_count"),
  CHECK (("status" = 'pending' AND "decided_at" IS NULL AND "decided_by_id" IS NULL AND "decided_by_source" IS NULL)
      OR ("status" IN ('approved','denied') AND "decided_at" IS NOT NULL AND "decided_by_id" IS NOT NULL AND "decided_by_source" IS NOT NULL AND "decided_by_source" IN ('user_table','admin_table')))
);
CREATE INDEX "api_access_requests_user_id_status_idx" ON "api_access_requests"("user_id","status");
CREATE UNIQUE INDEX "api_access_requests_one_pending" ON "api_access_requests"("user_id") WHERE "status" = 'pending';
CREATE TABLE "api_keys" (
  "id" UUID PRIMARY KEY,
  "grant_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "digest" CHAR(64) NOT NULL UNIQUE CHECK ("digest" ~ '^[0-9a-f]{64}$'),
  "display_prefix" VARCHAR(32) NOT NULL,
  "scopes" TEXT[] NOT NULL CHECK (cardinality("scopes") BETWEEN 1 AND 5 AND "scopes" <@ ARRAY['domains:read','mailboxes:read','mailboxes:create','messages:read','usage:read']::TEXT[]),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expires_at" TIMESTAMPTZ(6) NOT NULL,
  "revoked_at" TIMESTAMPTZ(6),
  "last_used_at" TIMESTAMPTZ(6),
  FOREIGN KEY ("grant_id","user_id") REFERENCES "api_access_grants"("id","user_id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "api_keys_grant_id_revoked_at_idx" ON "api_keys"("grant_id","revoked_at");
CREATE TABLE "api_domain_grants" (
  "grant_id" BIGINT NOT NULL REFERENCES "api_access_grants"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "domain_id" BIGINT NOT NULL REFERENCES "domains"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  PRIMARY KEY ("grant_id","domain_id")
);
CREATE INDEX "api_domain_grants_domain_id_idx" ON "api_domain_grants"("domain_id");
CREATE TABLE "api_usage_days" (
  "user_id" BIGINT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "day" DATE NOT NULL,
  "reserved" INTEGER NOT NULL DEFAULT 0 CHECK ("reserved" >= 0),
  "successful" INTEGER NOT NULL DEFAULT 0 CHECK ("successful" >= 0),
  PRIMARY KEY ("user_id","day")
);
CREATE TABLE "api_create_operations" (
  "id" UUID PRIMARY KEY,
  "user_id" BIGINT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "idempotency_digest" CHAR(64) NOT NULL CHECK ("idempotency_digest" ~ '^[0-9a-f]{64}$'),
  "payload_digest" CHAR(64) NOT NULL CHECK ("payload_digest" ~ '^[0-9a-f]{64}$'),
  "day" DATE NOT NULL,
  "status" VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending','succeeded','failed','uncertain')),
  "mailbox_uuid" UUID,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  UNIQUE ("user_id","idempotency_digest"),
  CHECK (("status" = 'succeeded') = ("mailbox_uuid" IS NOT NULL))
);
CREATE INDEX "api_create_operations_user_id_day_status_idx" ON "api_create_operations"("user_id","day","status");
CREATE TABLE "api_rate_buckets" (
  "bucket" VARCHAR(64) PRIMARY KEY,
  "window_start" TIMESTAMPTZ(6) NOT NULL,
  "count" INTEGER NOT NULL CHECK ("count" > 0),
  "expires_at" TIMESTAMPTZ(6) NOT NULL
);
CREATE INDEX "api_rate_buckets_expires_at_idx" ON "api_rate_buckets"("expires_at");
