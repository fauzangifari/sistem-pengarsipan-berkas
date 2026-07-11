"use server";

import { revalidatePath } from "next/cache";
import { softDeleteArsip } from "@/lib/arsip/soft-delete-arsip";
import { updateArsip } from "@/lib/arsip/update-arsip";
import { createArsip, NoRekeningDuplicateError } from "@/lib/arsip/create-arsip";
import { createArsipSchema } from "@/lib/validations/arsip";
import type { ArsipFormState } from "@/components/arsip-form";
import { requireActionCapability } from "@/lib/authz";
import { writeAuditLog } from "@/lib/audit-log";

export async function deleteArsipAction(id: string) {
  const session = await requireActionCapability("arsip:delete");
  await softDeleteArsip(id);
  await writeAuditLog({
    actorUserId: session.user.id,
    action: "arsip.soft_delete",
    entityType: "arsip_lunas",
    entityId: id,
  });
  revalidatePath("/dashboard");
  revalidatePath("/arsip");
}

export type UpdateDashboardState = ArsipFormState & { success?: boolean };
export type CreateDashboardState = ArsipFormState & { success?: boolean };

export async function createArsipDashboardAction(
  _prevState: CreateDashboardState,
  formData: FormData,
): Promise<CreateDashboardState> {
  const session = await requireActionCapability("arsip:create").catch(() => null);
  if (!session) {
    return { errors: { _form: ["Anda tidak memiliki izin untuk menambah arsip"] } };
  }

  const raw = {
    nama_nasabah: formData.get("nama_nasabah"),
    no_rekening: formData.get("no_rekening"),
    tanggal_pelunasan: formData.get("tanggal_pelunasan"),
    kode_lokasi_berkas: formData.get("kode_lokasi_berkas"),
    keterangan: formData.get("keterangan") || null,
  };

  const parsed = createArsipSchema.safeParse(raw);
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  try {
    const arsip = await createArsip(parsed.data);
    await writeAuditLog({
      actorUserId: session.user.id,
      action: "arsip.create",
      entityType: "arsip_lunas",
      entityId: arsip.id,
      metadata: { no_rekening: arsip.no_rekening },
    });
  } catch (e) {
    if (e instanceof NoRekeningDuplicateError) {
      return { errors: { no_rekening: [e.message] } };
    }
    throw e;
  }

  revalidatePath("/dashboard");
  revalidatePath("/arsip");
  return { success: true };
}

export async function updateArsipDashboardAction(
  id: string,
  _prevState: UpdateDashboardState,
  formData: FormData,
): Promise<UpdateDashboardState> {
  const session = await requireActionCapability("arsip:update").catch(() => null);
  if (!session) {
    return { errors: { _form: ["Anda tidak memiliki izin untuk mengubah arsip"] } };
  }

  const raw = {
    nama_nasabah: formData.get("nama_nasabah"),
    no_rekening: formData.get("no_rekening"),
    tanggal_pelunasan: formData.get("tanggal_pelunasan"),
    kode_lokasi_berkas: formData.get("kode_lokasi_berkas"),
    keterangan: formData.get("keterangan") || null,
  };

  const parsed = createArsipSchema.safeParse(raw);
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  try {
    const result = await updateArsip(id, parsed.data);
    if (result.count === 0) return { errors: { _form: ["Data tidak ditemukan atau sudah dihapus"] } };
    await writeAuditLog({
      actorUserId: session.user.id,
      action: "arsip.update",
      entityType: "arsip_lunas",
      entityId: id,
      metadata: { no_rekening: parsed.data.no_rekening },
    });
  } catch (e) {
    if (e instanceof NoRekeningDuplicateError) {
      return { errors: { no_rekening: [e.message] } };
    }
    throw e;
  }

  revalidatePath("/dashboard");
  revalidatePath("/arsip");
  return { success: true };
}
