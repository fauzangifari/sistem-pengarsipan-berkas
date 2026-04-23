import prisma from "@/lib/prisma";

export async function softDeleteArsip(id: string) {
  return prisma.arsipLunas.updateMany({
    where: { id, is_deleted: false },
    data: { is_deleted: true },
  });
}
