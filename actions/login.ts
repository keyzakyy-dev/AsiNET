"use server";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";

export type LoginState = { ok: boolean; message?: string };

/**
 * Hanya izinkan path internal sebagai tujuan setelah masuk. Nilai `next`
 * berasal dari query string, jadi URL absolut/protokol ganda ditolak agar
 * tidak bisa dipakai sebagai open redirect.
 */
function safeNext(raw: FormDataEntryValue | null): string {
  const value = typeof raw === "string" ? raw.trim() : "";
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/dashboard";
  }
  return value;
}

export async function loginAction(
  _prev: LoginState | undefined,
  formData: FormData
): Promise<LoginState> {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: safeNext(formData.get("next")),
    });
    return { ok: true };
  } catch (e) {
    if (e instanceof AuthError) {
      return { ok: false, message: "Email atau kata sandi salah." };
    }
    throw e;
  }
}
