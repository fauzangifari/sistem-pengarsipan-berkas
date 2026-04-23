import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import type { UpdateArsipInput } from "@/lib/validations/arsip";
import { NoRekeningDuplicateError } from "./create-arsip";

export async function updateArsip(id: string, input: UpdateArsipInput) {
  try {
    return await prisma.arsipLunas.updateMany({
      where: { id, is_deleted: false },
      data: {
        ...(input.nama_nasabah !== undefined && { nama_nasabah: input.nama_nasabah }),
        ...(input.no_rekening !== undefined && { no_rekening: input.no_rekening }),
        ...(input.tanggal_pelunasan !== undefined && {
          tanggal_pelunasan: input.tanggal_pelunasan,
        }),
        ...(input.kode_lokasi_berkas !== undefined && {
          kode_lokasi_berkas: input.kode_lokasi_berkas,
        }),
        ...(input.keterangan !== undefined && { keterangan: input.keterangan }),
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new NoRekeningDuplicateError();
    }
    throw e;
  }
}
