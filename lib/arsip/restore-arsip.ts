import prisma from "@/lib/prisma";

export async function restoreArsip(id: string) {
  return prisma.arsipLunas.updateMany({
    where: { id, is_deleted: true },
    data: { is_deleted: false },
  });
}

export async function restoreManyArsip(ids: string[]) {
  return prisma.arsipLunas.updateMany({
    where: { id: { in: ids }, is_deleted: true },
    data: { is_deleted: false },
  });
}
