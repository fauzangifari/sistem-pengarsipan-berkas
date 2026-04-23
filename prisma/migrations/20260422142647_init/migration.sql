-- CreateTable
CREATE TABLE "arsip_lunas" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "nama_nasabah" VARCHAR(150) NOT NULL,
    "no_rekening" VARCHAR(30) NOT NULL,
    "tanggal_pelunasan" DATE NOT NULL,
    "kode_lokasi_berkas" VARCHAR(100) NOT NULL,
    "keterangan" TEXT,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "arsip_lunas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "username" VARCHAR(50) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "arsip_lunas_no_rekening_key" ON "arsip_lunas"("no_rekening");

-- CreateIndex
CREATE INDEX "arsip_lunas_nama_nasabah_idx" ON "arsip_lunas"("nama_nasabah");

-- CreateIndex
CREATE INDEX "arsip_lunas_tanggal_pelunasan_idx" ON "arsip_lunas"("tanggal_pelunasan");

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_username_key" ON "admin_users"("username");
