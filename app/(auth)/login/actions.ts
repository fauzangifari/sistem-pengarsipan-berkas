"use server";

import { signIn } from "@/auth";
import { AuthError } from "next-auth";

export type LoginState = {
  error?: string;
  success?: boolean;
};

export async function authenticate(
  prevState: LoginState | undefined,
  formData: FormData,
): Promise<LoginState> {
  try {
    // redirect: false — kita kontrol navigasi dari sisi client
    // agar URL bar terupdate dengan benar (menghindari bug soft-nav useActionState)
    await signIn("credentials", {
      username: formData.get("username"),
      password: formData.get("password"),
      redirect: false,
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "ID Pengguna atau Kata Sandi salah." };
        default:
          return { error: "Terjadi kesalahan sistem." };
      }
    }
    // Error lain (bukan AuthError, bukan redirect) — lempar kembali
    throw error;
  }
}
