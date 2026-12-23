"use server";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const MaterialInput = z.object({
  classId: z.string().min(1),
  title: z.string().min(3, "Judul materi minimal 3 huruf"),
  content: z.string().min(10, "Konten minimal 10 huruf"),
  videoUrl: z.string().url("URL video tidak valid").optional().or(z.literal("")),
});

export type ActionState = { ok: boolean; message?: string };

async function assertOwnClass(classId: string, teacherId: string) {
  const c = await prisma.class.findFirst({ where: { id: classId, teacherId } });
  if (!c) throw new Error("Kelas bukan milikmu.");
  return c;
}

export async function saveMaterial(_p: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const user = await requireRole("GURU");
  const parsed = MaterialInput.safeParse({
    classId: formData.get("classId"),
    title: formData.get("title"),
    content: formData.get("content"),
    videoUrl: formData.get("videoUrl") ?? "",
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  await assertOwnClass(parsed.data.classId, user.id);

  const max = await prisma.material.aggregate({
    where: { classId: parsed.data.classId },
    _max: { orderIndex: true },
  });

  await prisma.material.create({
    data: {
      classId: parsed.data.classId,
      title: parsed.data.title,
      content: parsed.data.content,
      videoUrl: parsed.data.videoUrl || null,
      orderIndex: (max._max.orderIndex ?? 0) + 1,
    },
  });

  revalidatePath(`/kelas/${parsed.data.classId}/materi`);
  return { ok: true };
}

export async function moveMaterial(classId: string, materialId: string, dir: "up" | "down") {
  const user = await requireRole("GURU");
  await assertOwnClass(classId, user.id);

  const list = await prisma.material.findMany({ where: { classId }, orderBy: { orderIndex: "asc" } });
  const i = list.findIndex((m) => m.id === materialId);
  if (i < 0) return; // materi bukan milik kelas ini
  const j = dir === "up" ? i - 1 : i + 1;
  if (j < 0 || j >= list.length) return;

  await prisma.$transaction([
    prisma.material.update({ where: { id: list[i].id }, data: { orderIndex: list[j].orderIndex } }),
    prisma.material.update({ where: { id: list[j].id }, data: { orderIndex: list[i].orderIndex } }),
  ]);
  revalidatePath(`/kelas/${classId}/materi`);
}

export async function deleteMaterial(classId: string, materialId: string) {
  const user = await requireRole("GURU");
  await assertOwnClass(classId, user.id);
  // Pastikan materi memang milik kelas yang dicek kepemilikannya — cegah IDOR
  // (guru menghapus materi kelas guru lain dengan memalsukan classId milik sendiri).
  const material = await prisma.material.findFirst({
    where: { id: materialId, classId },
    select: { id: true },
  });
  if (!material) throw new Error("Materi tidak ditemukan di kelas ini.");
  await prisma.material.delete({ where: { id: material.id } });
  revalidatePath(`/kelas/${classId}/materi`);
}

/** Lapis 3: tandai materi selesai hanya untuk siswa yang enroll di kelas materi tsb. */
export async function markMaterialDone(_p: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const user = await requireRole("SISWA");
  const materialId = String(formData.get("materialId") ?? "");

  const material = await prisma.material.findUnique({
    where: { id: materialId },
    select: { classId: true, orderIndex: true },
  });
  if (!material) return { ok: false, message: "Materi tidak ditemukan." };

  const enrolled = await prisma.enrollment.findUnique({
    where: { studentId_classId: { studentId: user.id, classId: material.classId } },
  });
  if (!enrolled) return { ok: false, message: "Kamu tidak terdaftar di kelas ini." };

  // Materi dipelajari berurutan: materi sebelumnya harus sudah ditandai selesai.
  const earlier = await prisma.material.findMany({
    where: { classId: material.classId, orderIndex: { lt: material.orderIndex } },
    select: { id: true },
  });
  if (earlier.length > 0) {
    const doneEarlier = await prisma.progress.count({
      where: { studentId: user.id, materialId: { in: earlier.map((m) => m.id) } },
    });
    if (doneEarlier < earlier.length) {
      return { ok: false, message: "Selesaikan materi sebelumnya dulu." };
    }
  }

  await prisma.progress.upsert({
    where: { studentId_materialId: { studentId: user.id, materialId } },
    update: {},
    create: { studentId: user.id, materialId },
  });

  revalidatePath(`/kelas/${material.classId}`);
  return { ok: true };
}
