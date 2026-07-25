-- DropIndex
DROP INDEX "arsip_lunas_nama_nasabah_idx";

-- DropIndex
DROP INDEX "arsip_lunas_tanggal_pelunasan_idx";

-- CreateIndex
CREATE INDEX "arsip_lunas_is_deleted_tanggal_pelunasan_idx" ON "arsip_lunas"("is_deleted", "tanggal_pelunasan");

-- CreateIndex
CREATE INDEX "arsip_lunas_is_deleted_nama_nasabah_idx" ON "arsip_lunas"("is_deleted", "nama_nasabah");

-- CreateIndex
CREATE INDEX "arsip_lunas_is_deleted_created_at_idx" ON "arsip_lunas"("is_deleted", "created_at");
