import prisma from "@/lib/prisma";

export async function getArsipById(id: string) {
  return prisma.arsipLunas.findFirst({
    where: { id, is_deleted: false },
    select: {
      id: true,
      nama_nasabah: true,
      no_rekening: true,
      tanggal_pelunasan: true,
      kode_lokasi_berkas: true,
      keterangan: true,
    },
  });
}
