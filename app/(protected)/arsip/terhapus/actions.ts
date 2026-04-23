"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { restoreArsip } from "@/lib/arsip/restore-arsip";

export async function restoreArsipAction(id: string) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");
  await restoreArsip(id);
  revalidatePath("/arsip/terhapus");
  revalidatePath("/dashboard");
}
