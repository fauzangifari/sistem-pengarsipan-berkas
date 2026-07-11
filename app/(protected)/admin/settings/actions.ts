"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireActionCapability } from "@/lib/authz";
import { writeAuditLog } from "@/lib/audit-log";

export type SettingsActionState = {
  success?: boolean;
  errors?: {
    _form?: string[];
  };
};

const updateSettingsSchema = z.object({
  defaultPerPage: z.coerce.number().int().min(5).max(100),
  exportEnabled: z.enum(["true", "false"]),
  allowBulkRestore: z.enum(["true", "false"]),
});

export async function updateSystemSettingsAction(
  _prevState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const session = await requireActionCapability("settings:manage").catch(() => null);
  if (!session) {
    return { errors: { _form: ["Anda tidak memiliki izin untuk mengubah pengaturan"] } };
  }

  const parsed = updateSettingsSchema.safeParse({
    defaultPerPage: formData.get("defaultPerPage"),
    exportEnabled: formData.get("exportEnabled"),
    allowBulkRestore: formData.get("allowBulkRestore"),
  });

  if (!parsed.success) {
    return { errors: { _form: [parsed.error.issues[0]?.message ?? "Input tidak valid"] } };
  }

  const payload = parsed.data;

  await prisma.$transaction([
    prisma.systemSetting.upsert({
      where: { key: "default_per_page" },
      update: {
        value: String(payload.defaultPerPage),
        updated_by_user_id: session.user.id,
      },
      create: {
        key: "default_per_page",
        value: String(payload.defaultPerPage),
        updated_by_user_id: session.user.id,
      },
    }),
    prisma.systemSetting.upsert({
      where: { key: "export_enabled" },
      update: {
        value: payload.exportEnabled,
        updated_by_user_id: session.user.id,
      },
      create: {
        key: "export_enabled",
        value: payload.exportEnabled,
        updated_by_user_id: session.user.id,
      },
    }),
    prisma.systemSetting.upsert({
      where: { key: "allow_bulk_restore" },
      update: {
        value: payload.allowBulkRestore,
        updated_by_user_id: session.user.id,
      },
      create: {
        key: "allow_bulk_restore",
        value: payload.allowBulkRestore,
        updated_by_user_id: session.user.id,
      },
    }),
  ]);

  await writeAuditLog({
    actorUserId: session.user.id,
    action: "settings.update",
    entityType: "system_settings",
    metadata: {
      default_per_page: payload.defaultPerPage,
      export_enabled: payload.exportEnabled === "true",
      allow_bulk_restore: payload.allowBulkRestore === "true",
    },
  });

  revalidatePath("/admin/settings");
  revalidatePath("/dashboard");
  revalidatePath("/arsip/terhapus");
  return { success: true };
}
