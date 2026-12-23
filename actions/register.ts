"use server";
import { signIn } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

const RegisterInput = z.object({
  name: z.string().min(2, "Nama minimal 2 huruf"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  role: z.enum(["GURU", "SISWA"]),
});

export type RegisterState =
  | { ok: true }
  | { ok: false; message: string };

export async function registerAction(
  _prev: RegisterState | undefined,
  formData: FormData
): Promise<RegisterState> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  };
  const parsed = RegisterInput.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }
  const { name, email, password, role } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, message: "Email sudah terdaftar. Silakan masuk." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { name, email, passwordHash, role } });

  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  } catch (e) {
    if (e instanceof AuthError) {
      // Sesi gagal dibuat otomatis — arahkan ke login agar siswa masuk manual.
      redirect("/login");
    }
    throw e;
  }
  return { ok: true };
}
