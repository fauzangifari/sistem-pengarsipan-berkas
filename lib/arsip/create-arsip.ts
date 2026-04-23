import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import type { CreateArsipInput } from "@/lib/validations/arsip";

export class NoRekeningDuplicateError extends Error {
  constructor() {
    super("Nomor rekening sudah terdaftar dalam sistem");
    this.name = "NoRekeningDuplicateError";
  }
}

export async function createArsip(input: CreateArsipInput) {
  try {
    return await prisma.arsipLunas.create({
      data: {
        nama_nasabah: input.nama_nasabah,
        no_rekening: input.no_rekening,
        tanggal_pelunasan: input.tanggal_pelunasan,
        kode_lokasi_berkas: input.kode_lokasi_berkas,
        keterangan: input.keterangan ?? null,
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new NoRekeningDuplicateError();
    }
    throw e;
  }
}
