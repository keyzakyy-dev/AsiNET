"use server";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkQuizAccess, quizLockedMessage } from "@/lib/quiz-access";

const QuizInput = z.object({
  classId: z.string().min(1),
  title: z.string().min(3, "Judul kuis minimal 3 huruf"),
  maxAttempts: z.coerce.number().int().min(1).max(20),
});

const QuestionInput = z.object({
  text: z.string().min(5, "Teks soal minimal 5 huruf"),
  options: z.array(z.object({ text: z.string().min(1), isCorrect: z.boolean() })).min(2, "Minimal 2 opsi"),
});

export type ActionState = { ok: boolean; message?: string };

async function assertOwnClass(classId: string, teacherId: string) {
  const c = await prisma.class.findFirst({ where: { id: classId, teacherId } });
  if (!c) throw new Error("Kelas bukan milikmu.");
  return c;
}

/** Buat kuis kosong milik kelas (soal ditambahkan lewat saveQuestion). */
export async function createQuiz(_p: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const user = await requireRole("GURU");
  const parsed = QuizInput.safeParse({
    classId: formData.get("classId"),
    title: formData.get("title"),
    maxAttempts: formData.get("maxAttempts") ?? 1,
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  await assertOwnClass(parsed.data.classId, user.id);

  const quiz = await prisma.quiz.create({
    data: { classId: parsed.data.classId, title: parsed.data.title, maxAttempts: parsed.data.maxAttempts },
  });
  revalidatePath(`/kelas/${parsed.data.classId}/kuis/baru`);
  redirect(`/kelas/${parsed.data.classId}/kuis/baru?quiz=${quiz.id}`);
}

/** Tambah satu soal pilihan ganda ke kuis. */
export async function saveQuestion(_p: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const user = await requireRole("GURU");
  const quizId = String(formData.get("quizId") ?? "");
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId }, select: { classId: true, class: { select: { teacherId: true } } } });
  if (!quiz || quiz.class.teacherId !== user.id) return { ok: false, message: "Kuis tidak ditemukan." };

  const optionTexts = ["a", "b", "c", "d"].map((k) => String(formData.get(`opt_${k}`) ?? "").trim());
  const correctIdx = Number(formData.get("correct") ?? 0);
  const options = optionTexts
    .map((text, i) => ({ text, isCorrect: i === correctIdx }))
    .filter((o) => o.text.length > 0);

  const parsed = QuestionInput.safeParse({ text: formData.get("text"), options });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  if (!parsed.data.options.some((o) => o.isCorrect)) {
    return { ok: false, message: "Tandai satu jawaban benar." };
  }

  const max = await prisma.question.aggregate({ where: { quizId }, _max: { orderIndex: true } });

  await prisma.question.create({
    data: {
      quizId,
      text: parsed.data.text,
      orderIndex: (max._max.orderIndex ?? 0) + 1,
      options: { create: parsed.data.options },
    },
  });

  revalidatePath(`/kelas/${quiz.classId}/kuis/baru`);
  return { ok: true };
}

const SubmitInput = z.object({
  quizId: z.string().min(1),
  answers: z.record(z.string(), z.string()), // questionId -> optionId
});

/**
 * Submit kuis. Semua penilaian di server:
 * - validasi Zod, cek enrollment, attemptNo dihitung server
 * - kunci jawaban tidak pernah dibaca dari client
 * - satu transaksi menulis Attempt + Answer
 */
export async function submitQuiz(_p: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const user = await requireRole("SISWA");
  const quizId = String(formData.get("quizId") ?? "");

  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    select: { id: true, classId: true, maxAttempts: true },
  });
  if (!quiz) return { ok: false, message: "Kuis tidak ditemukan." };

  const enrolled = await prisma.enrollment.findUnique({
    where: { studentId_classId: { studentId: user.id, classId: quiz.classId } },
  });
  if (!enrolled) return { ok: false, message: "Kamu tidak terdaftar di kelas ini." };

  // Syarat yang sama dengan halaman /kerjakan — ditegakkan di server, bukan hanya UI.
  const access = await checkQuizAccess(quiz.classId, user.id);
  if (!access.unlocked) return { ok: false, message: quizLockedMessage(access) };

  const rawAnswers: Record<string, string> = {};
  formData.forEach((v, k) => {
    if (k.startsWith("q_") && typeof v === "string") rawAnswers[k.slice(2)] = v;
  });
  const parsed = SubmitInput.safeParse({ quizId, answers: rawAnswers });
  if (!parsed.success) return { ok: false, message: "Format jawaban tidak valid." };

  // Ambil soal + opsi beserta kunci (di server saja).
  const questions = await prisma.question.findMany({
    where: { quizId },
    select: { id: true, points: true, options: { select: { id: true, isCorrect: true } } },
  });
  if (questions.length === 0) return { ok: false, message: "Kuis belum punya soal." };

  let correctCount = 0;
  let totalPoints = 0;
  const answersToCreate: { questionId: string; optionId: string }[] = [];

  for (const q of questions) {
    totalPoints += q.points;
    const chosen = parsed.data.answers[q.id];
    if (!chosen) continue;
    const opt = q.options.find((o) => o.id === chosen);
    if (!opt) continue;
    answersToCreate.push({ questionId: q.id, optionId: opt.id });
    if (opt.isCorrect) correctCount += q.points;
  }

  const score = totalPoints === 0 ? 0 : Math.round((correctCount / totalPoints) * 100);

  // attemptNo dihitung server; unique (quizId, studentId, attemptNo) mencegah dobel.
  const last = await prisma.attempt.findFirst({
    where: { quizId, studentId: user.id },
    orderBy: { attemptNo: "desc" },
    select: { attemptNo: true },
  });
  const attemptNo = (last?.attemptNo ?? 0) + 1;

  if (attemptNo > quiz.maxAttempts) {
    return { ok: false, message: "Batas percobaan sudah habis." };
  }

  let attempt;
  try {
    attempt = await prisma.$transaction(async (tx) => {
      const created = await tx.attempt.create({
        data: { quizId, studentId: user.id, attemptNo, score },
      });
      if (answersToCreate.length > 0) {
        await tx.answer.createMany({
          data: answersToCreate.map((a) => ({ ...a, attemptId: created.id })),
        });
      }
      return created;
    });
  } catch (e) {
    // Dua submit bersamaan bisa menghitung attemptNo yang sama; unique constraint
    // menolak salah satunya (P2002) — beri pesan ramah, bukan error 500.
    if (typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002") {
      return { ok: false, message: "Jawaban sudah terkirim. Muat ulang halaman untuk melihat hasil." };
    }
    throw e;
  }

  revalidatePath("/nilai");
  redirect(`/kuis/${quizId}/hasil?attempt=${attempt.id}`);
}
