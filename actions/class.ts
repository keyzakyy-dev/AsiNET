"use server";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

const ClassInput = z.object({
  title: z.string().min(3, "Nama kelas minimal 3 huruf"),
  description: z.string().min(5, "Deskripsi minimal 5 huruf"),
});

export type ActionState = { ok: boolean; message?: string };

export async function createClass(_p: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const user = await requireRole("GURU");
  const parsed = ClassInput.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  const created = await prisma.class.create({
    data: { ...parsed.data, teacherId: user.id },
  });
  revalidatePath("/dashboard");
  redirect(`/kelas/${created.id}/materi`);
}

/**
 * Hapus kelas milik guru sendiri. Relasi di skema memakai onDelete: Cascade,
 * jadi materi, kuis, soal, progres, dan percobaan siswa ikut terhapus permanen.
 */
export async function deleteClass(formData: FormData): Promise<void> {
  const user = await requireRole("GURU");
  const classId = String(formData.get("classId") ?? "");
  if (!classId) return;

  const kelas = await prisma.class.findFirst({
    where: { id: classId, teacherId: user.id },
    select: { id: true },
  });
  if (!kelas) return;

  await prisma.class.delete({ where: { id: kelas.id } });
  revalidatePath("/kelas");
  revalidatePath("/dashboard");
  redirect("/kelas");
}

export async function joinClass(_p: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const user = await requireRole("SISWA");
  const classId = String(formData.get("classId") ?? "");
  if (!classId) return { ok: false, message: "Kelas tidak ditemukan." };

  const kelas = await prisma.class.findUnique({ where: { id: classId }, select: { id: true } });
  if (!kelas) return { ok: false, message: "Kelas tidak ditemukan." };

  const exists = await prisma.enrollment.findUnique({
    where: { studentId_classId: { studentId: user.id, classId } },
  });
  if (exists) return { ok: false, message: "Kamu sudah terdaftar di kelas ini." };

  try {
    await prisma.enrollment.create({ data: { studentId: user.id, classId } });
  } catch (e) {
    // Balapan klik ganda: unique (studentId, classId) menolak baris kedua (P2002).
    if (typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002") {
      return { ok: false, message: "Kamu sudah terdaftar di kelas ini." };
    }
    throw e;
  }
  revalidatePath("/kelas");
  return { ok: true };
}
