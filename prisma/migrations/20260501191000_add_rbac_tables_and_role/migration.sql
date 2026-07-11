-- Ensure enum used by AdminUser.role exists
DO $$
BEGIN
  CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'STAFF');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Backfill role support for databases created from older migrations
ALTER TABLE "admin_users"
ADD COLUMN IF NOT EXISTS "role" "UserRole";

UPDATE "admin_users"
SET "role" = 'ADMIN'::"UserRole"
WHERE "role" IS NULL;

ALTER TABLE "admin_users"
ALTER COLUMN "role" SET DEFAULT 'ADMIN'::"UserRole";

ALTER TABLE "admin_users"
ALTER COLUMN "role" SET NOT NULL;

-- Create audit_logs table expected by schema and app logic
CREATE TABLE IF NOT EXISTS "audit_logs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "actor_user_id" UUID,
  "action" VARCHAR(100) NOT NULL,
  "entity_type" VARCHAR(100) NOT NULL,
  "entity_id" VARCHAR(100),
  "metadata" JSONB,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'audit_logs_actor_user_id_fkey'
  ) THEN
    ALTER TABLE "audit_logs"
    ADD CONSTRAINT "audit_logs_actor_user_id_fkey"
    FOREIGN KEY ("actor_user_id")
    REFERENCES "admin_users"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS "audit_logs_action_idx" ON "audit_logs"("action");
CREATE INDEX IF NOT EXISTS "audit_logs_entity_type_idx" ON "audit_logs"("entity_type");
CREATE INDEX IF NOT EXISTS "audit_logs_created_at_idx" ON "audit_logs"("created_at");
CREATE INDEX IF NOT EXISTS "audit_logs_actor_user_id_idx" ON "audit_logs"("actor_user_id");

-- Create system_settings table expected by seed and admin settings page
CREATE TABLE IF NOT EXISTS "system_settings" (
  "key" VARCHAR(100) NOT NULL,
  "value" TEXT NOT NULL,
  "updated_by_user_id" UUID,
  "updated_at" TIMESTAMPTZ NOT NULL,

  CONSTRAINT "system_settings_pkey" PRIMARY KEY ("key")
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'system_settings_updated_by_user_id_fkey'
  ) THEN
    ALTER TABLE "system_settings"
    ADD CONSTRAINT "system_settings_updated_by_user_id_fkey"
    FOREIGN KEY ("updated_by_user_id")
    REFERENCES "admin_users"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
  END IF;
END $$;
