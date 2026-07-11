import prisma from "@/lib/prisma";

export type SystemSettings = {
  defaultPerPage: number;
  exportEnabled: boolean;
  allowBulkRestore: boolean;
};

const FALLBACK_SETTINGS: SystemSettings = {
  defaultPerPage: 10,
  exportEnabled: true,
  allowBulkRestore: true,
};

function parsePerPage(value: string | undefined): number {
  if (!value) return FALLBACK_SETTINGS.defaultPerPage;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return FALLBACK_SETTINGS.defaultPerPage;
  return Math.min(100, Math.max(5, parsed));
}

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

export async function getSystemSettings(): Promise<SystemSettings> {
  const rows = await prisma.systemSetting.findMany({
    where: {
      key: {
        in: ["default_per_page", "export_enabled", "allow_bulk_restore"],
      },
    },
    select: { key: true, value: true },
  });

  const map = new Map(rows.map((row) => [row.key, row.value]));

  return {
    defaultPerPage: parsePerPage(map.get("default_per_page")),
    exportEnabled: parseBoolean(map.get("export_enabled"), FALLBACK_SETTINGS.exportEnabled),
    allowBulkRestore: parseBoolean(
      map.get("allow_bulk_restore"),
      FALLBACK_SETTINGS.allowBulkRestore,
    ),
  };
}
