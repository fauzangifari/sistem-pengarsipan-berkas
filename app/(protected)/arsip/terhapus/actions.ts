"use server";

import { revalidatePath } from "next/cache";
import { restoreArsip } from "@/lib/arsip/restore-arsip";
import { requireActionCapability } from "@/lib/authz";
import { writeAuditLog } from "@/lib/audit-log";
import { z } from "zod";
import { restoreManyArsip } from "@/lib/arsip/restore-arsip";
import { getSystemSettings } from "@/lib/system-settings";

export async function restoreArsipAction(id: string) {
  const session = await requireActionCapability("arsip:restore");
  await restoreArsip(id);
  await writeAuditLog({
    actorUserId: session.user.id,
    action: "arsip.restore",
    entityType: "arsip_lunas",
    entityId: id,
  });
  revalidatePath("/arsip/terhapus");
  revalidatePath("/dashboard");
}

const restoreManySchema = z.object({
  selectedIds: z.array(z.string().uuid()).min(1, "Pilih minimal 1 arsip"),
});

export async function restoreManyArsipAction(formData: FormData) {
  const session = await requireActionCapability("arsip:restore");
  const settings = await getSystemSettings();
  if (!settings.allowBulkRestore) {
    throw new Error("Restore massal dinonaktifkan oleh admin");
  }
  const parsed = restoreManySchema.safeParse({
    selectedIds: formData.getAll("selectedIds"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Input tidak valid");
  }

  const result = await restoreManyArsip(parsed.data.selectedIds);

  await writeAuditLog({
    actorUserId: session.user.id,
    action: "arsip.restore.bulk",
    entityType: "arsip_lunas",
    metadata: { restored_count: result.count, selected_ids: parsed.data.selectedIds },
  });

  revalidatePath("/arsip/terhapus");
  revalidatePath("/dashboard");
}
