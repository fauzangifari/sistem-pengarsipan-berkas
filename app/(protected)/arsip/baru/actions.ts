"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { createArsip, NoRekeningDuplicateError } from "@/lib/arsip/create-arsip";
import { createArsipSchema } from "@/lib/validations/arsip";
import type { ArsipFormState } from "@/components/arsip-form";

export async function createArsipAction(
  _prevState: ArsipFormState,
  formData: FormData,
): Promise<ArsipFormState> {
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
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await createArsip(parsed.data);
  } catch (e) {
    if (e instanceof NoRekeningDuplicateError) {
      return { errors: { no_rekening: [e.message] } };
    }
    throw e;
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
