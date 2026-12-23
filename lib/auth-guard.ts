import { auth } from "@/auth";
import { redirect } from "next/navigation";

export type Role = "GURU" | "SISWA";

/** Lapis 2: otorisasi di server. Redirect ke login bila belum masuk. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user;
}

/** Lapis 2: pastikan role pengguna diizinkan; jika tidak, kirim ke dasbornya. */
export async function requireRole(role: Role) {
  const user = await requireUser();
  if (user.role !== role) redirect("/dashboard");
  return user;
}
