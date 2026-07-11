export type BadgeTone = "emerald" | "sky" | "rose" | "amber" | "violet" | "indigo" | "neutral";

type ActionMeta = {
  label: string;
  tone: BadgeTone;
};

// Peta string aksi teknis (yang dicatat writeAuditLog) → label Indonesia + warna badge.
const ACTION_META: Record<string, ActionMeta> = {
  "arsip.create": { label: "Tambah Arsip", tone: "emerald" },
  "arsip.update": { label: "Ubah Arsip", tone: "sky" },
  "arsip.soft_delete": { label: "Hapus Arsip", tone: "rose" },
  "arsip.restore": { label: "Pulihkan Arsip", tone: "amber" },
  "arsip.restore.bulk": { label: "Pulihkan Massal", tone: "amber" },
  "arsip.export": { label: "Ekspor Arsip", tone: "violet" },
  "users.create": { label: "Tambah User", tone: "indigo" },
  "users.role.update": { label: "Ubah Role User", tone: "indigo" },
  "users.status.update": { label: "Ubah Status User", tone: "indigo" },
  "users.password.reset": { label: "Reset Password", tone: "amber" },
  "settings.update": { label: "Ubah Pengaturan", tone: "neutral" },
};

export function getActionMeta(action: string): ActionMeta {
  return ACTION_META[action] ?? { label: action, tone: "neutral" };
}

export const badgeToneClass: Record<BadgeTone, string> = {
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  sky: "bg-sky-50 text-sky-700 ring-sky-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  neutral: "bg-neutral-100 text-neutral-600 ring-neutral-200",
};

// Label ramah untuk tipe entitas.
export function entityLabel(entityType: string): string {
  switch (entityType) {
    case "arsip_lunas":
      return "Arsip";
    case "admin_user":
      return "User";
    case "system_settings":
      return "Pengaturan";
    default:
      return entityType;
  }
}
