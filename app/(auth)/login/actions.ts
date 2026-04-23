"use server";

import { signIn } from "@/auth";
import { AuthError } from "next-auth";

export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  try {
    // Gunakan signIn langsung dengan formData
    // NextAuth v5 secara otomatis menangani redirect ke dashboard jika berhasil
    await signIn("credentials", formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return "ID Pengguna atau Kata Sandi salah.";
        default:
          return "Terjadi kesalahan sistem.";
      }
    }
    // SANGAT PENTING: Lemparkan kembali error jika itu adalah redirect dari Next.js
    // Jika tidak dilempar, redirect tidak akan pernah terjadi
    throw error;
  }
}
