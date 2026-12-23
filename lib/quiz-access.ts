import { prisma } from "@/lib/prisma";

/** Satu-satunya ambang lulus kuis. Dipakai hasil, nilai, dasbor, dan progres guru. */
export const PASSING_SCORE = 70;

/**
 * Lapis 3: syarat membuka kuis = seluruh materi kelas sudah ditandai selesai.
 *
 * Dipakai bersama oleh halaman `/kuis/[id]/kerjakan` dan `submitQuiz`, supaya
 * aturan yang sama tidak bisa berbeda antara tampilan dan penegakan server.
 * UI hanya menyembunyikan tombol; fungsi inilah yang benar-benar menolak.
 */
export type QuizAccess =
  | { unlocked: true; done: number; total: number }
  | { unlocked: false; done: number; total: number; reason: "no-materials" | "incomplete" };

export async function checkQuizAccess(classId: string, studentId: string): Promise<QuizAccess> {
  const [total, done] = await Promise.all([
    prisma.material.count({ where: { classId } }),
    prisma.progress.count({ where: { studentId, material: { classId } } }),
  ]);

  // Kelas tanpa materi belum punya apa pun untuk dipelajari — kuis tetap terkunci.
  if (total === 0) return { unlocked: false, done, total, reason: "no-materials" };
  if (done < total) return { unlocked: false, done, total, reason: "incomplete" };
  return { unlocked: true, done, total };
}

/** Pesan seragam untuk siswa yang mencoba mengerjakan kuis terlalu dini. */
export function quizLockedMessage(access: Exclude<QuizAccess, { unlocked: true }>): string {
  if (access.reason === "no-materials") {
    return "Kelas ini belum punya materi, jadi kuis belum bisa dikerjakan.";
  }
  return `Selesaikan semua materi dulu (${access.done}/${access.total} selesai) untuk membuka kuis ini.`;
}
