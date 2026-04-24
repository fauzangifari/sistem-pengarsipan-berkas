"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { softDeleteArsip } from "@/lib/arsip/soft-delete-arsip";
import { updateArsip } from "@/lib/arsip/update-arsip";
import { createArsip, NoRekeningDuplicateError } from "@/lib/arsip/create-arsip";
import { createArsipSchema } from "@/lib/validations/arsip";
import type { ArsipFormState } from "@/components/arsip-form";

export async function deleteArsipAction(id: string) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");
  await softDeleteArsip(id);
  revalidatePath("/dashboard");
}

export type UpdateDashboardState = ArsipFormState & { success?: boolean };
export type CreateDashboardState = ArsipFormState & { success?: boolean };

export async function createArsipDashboardAction(
  _prevState: CreateDashboardState,
  formData: FormData,
): Promise<CreateDashboardState> {
  const session = await auth();
  if (!session) return { errors: { _form: ["Sesi tidak valid, silakan login ulang"] } };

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
    await createArsip(parsed.data);
  } catch (e) {
    if (e instanceof NoRekeningDuplicateError) {
      return { errors: { no_rekening: [e.message] } };
    }
    throw e;
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateArsipDashboardAction(
  id: string,
  _prevState: UpdateDashboardState,
  formData: FormData,
): Promise<UpdateDashboardState> {
  const session = await auth();
  if (!session) return { errors: { _form: ["Sesi tidak valid, silakan login ulang"] } };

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
  } catch (e) {
    if (e instanceof NoRekeningDuplicateError) {
      return { errors: { no_rekening: [e.message] } };
    }
    throw e;
  }

  revalidatePath("/dashboard");
  return { success: true };
}
