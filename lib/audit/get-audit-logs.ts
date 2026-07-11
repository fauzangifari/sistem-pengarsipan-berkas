import prisma from "@/lib/prisma";
import type { SearchAuditQuery } from "@/lib/validations/audit";

export async function listAuditLogs(query: Partial<SearchAuditQuery> = {}) {
  const { q, action, dari, sampai, page = 1, perPage = 20 } = query;

  // `sampai` dianggap inklusif untuk satu hari penuh: geser ke awal hari berikutnya.
  const sampaiExclusive = sampai
    ? new Date(sampai.getFullYear(), sampai.getMonth(), sampai.getDate() + 1)
    : undefined;

  const where = {
    ...(action && { action }),
    ...(q && {
      OR: [
        { entity_type: { contains: q, mode: "insensitive" as const } },
        { entity_id: { contains: q, mode: "insensitive" as const } },
        { action: { contains: q, mode: "insensitive" as const } },
      ],
    }),
    ...(dari || sampaiExclusive
      ? {
          created_at: {
            ...(dari && { gte: dari }),
            ...(sampaiExclusive && { lt: sampaiExclusive }),
          },
        }
      : {}),
  };

  const [data, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      select: {
        id: true,
        action: true,
        entity_type: true,
        entity_id: true,
        metadata: true,
        created_at: true,
        actor: { select: { username: true } },
      },
      orderBy: { created_at: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { data, total, page, perPage };
}

export async function getDistinctAuditActions(): Promise<string[]> {
  const rows = await prisma.auditLog.findMany({
    distinct: ["action"],
    select: { action: true },
    orderBy: { action: "asc" },
  });
  return rows.map((r) => r.action);
}
