-- Enable pg_trgm for trigram-based contains search on no_rekening
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Enforce numeric-only no_rekening (1..30 digits) at the database layer
ALTER TABLE "arsip_lunas"
  ADD CONSTRAINT "arsip_lunas_no_rekening_numeric_check"
  CHECK ("no_rekening" ~ '^[0-9]{1,30}$');

-- Partial GIN trigram index to accelerate ILIKE/contains searches on active rows
CREATE INDEX "arsip_lunas_no_rekening_trgm_active_idx"
  ON "arsip_lunas" USING GIN ("no_rekening" gin_trgm_ops)
  WHERE "is_deleted" = false;
