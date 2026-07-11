"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { updateArsip } from "@/lib/arsip/update-arsip";
import { NoRekeningDuplicateError } from "@/lib/arsip/create-arsip";
import { createArsipSchema } from "@/lib/validations/arsip";
import type { ArsipFormState } from "@/components/arsip-form";
import { requireActionCapability } from "@/lib/authz";
import { writeAuditLog } from "@/lib/audit-log";

export async function updateArsipAction(
  id: string,
  _prevState: ArsipFormState,
  formData: FormData,
): Promise<ArsipFormState> {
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
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    const result = await updateArsip(id, parsed.data);
    if (result.count === 0) {
      return { errors: { _form: ["Data tidak ditemukan atau sudah dihapus"] } };
    }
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
  redirect("/dashboard");
}
