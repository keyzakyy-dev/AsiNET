import { Shell } from "@/components/shell";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PASSING_SCORE } from "@/lib/quiz-access";

export default async function HasilKuisPage({ params, searchParams }: { params: { id: string }; searchParams: { attempt?: string } }) {
  const user = await requireRole("SISWA");

  const attempt = await prisma.attempt.findFirst({
    where: { id: searchParams.attempt ?? "", quizId: params.id, studentId: user.id },
    include: {
      quiz: { select: { title: true, maxAttempts: true, classId: true } },
      answers: {
        include: {
          question: { select: { id: true, text: true } },
          option: { select: { text: true, isCorrect: true } },
        },
      },
    },
  });
  if (!attempt) notFound();

  const questions = await prisma.question.findMany({
    where: { quizId: params.id },
    orderBy: { orderIndex: "asc" },
    select: { id: true, text: true, points: true, options: { select: { id: true, text: true, isCorrect: true } } },
  });

  const byQuestion = new Map(attempt.answers.map((a) => [a.question.id, a]));
  const totalPoints = questions.reduce((s, q) => s + q.points, 0);
  const correct = attempt.answers.filter((a) => a.option.isCorrect).length;
  const wrong = questions.length - correct;
  const passed = attempt.score >= PASSING_SCORE;
  const attemptsUsed = await prisma.attempt.count({ where: { quizId: params.id, studentId: user.id } });

  return (
    <Shell active="nilai" title={attempt.quiz.title} crumbs={["Dasbor", "Nilai", "Hasil"]}>
      <h2 className="h2">Hasil Kuis {attempt.quiz.title}</h2>
      <p className="text-[13px] text-[#6E6E73] mt-1 mb-5">
        Percobaan {attempt.attemptNo} dari {attempt.quiz.maxAttempts}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 max-w-[900px]">
        <div className="card p-5 md:col-span-1">
          <div className="flex items-center gap-3">
            <span className={`text-[56px] leading-none font-extrabold ${passed ? "text-[#1B7A3D]" : "text-[#B26A00]"}`}>{attempt.score}</span>
            <span className="text-[13px] text-[#6E6E73]">dari 100</span>
            <span className={passed ? "pill-ok ml-auto" : "pill-pr ml-auto"}>{passed ? "Lulus" : "Belum"}</span>
          </div>
          <div className="text-[12px] text-[#6E6E73] mt-2">{correct} benar · {wrong} salah · {totalPoints} poin</div>
        </div>
        <div className="card p-5">
          <div className="text-[32px] font-extrabold text-[#1B7A3D]">{correct}</div>
          <div className="text-[13px] text-[#6E6E73]">Benar</div>
        </div>
        <div className="card p-5">
          <div className="text-[32px] font-extrabold text-[#B3261E]">{wrong}</div>
          <div className="text-[13px] text-[#6E6E73]">Salah</div>
        </div>
      </div>

      <h3 className="h3 mb-3">Pembahasan</h3>
      <div className="space-y-3 max-w-[900px]">
        {questions.map((q) => {
          const a = byQuestion.get(q.id);
          const key = q.options.find((o) => o.isCorrect);
          const isRight = a?.option.isCorrect ?? false;
          return (
            <div key={q.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div className="text-sm font-semibold">{q.text}</div>
                <span className={isRight ? "pill-ok shrink-0" : "pill-nd shrink-0"}>{isRight ? "Benar" : a ? "Salah" : "Kosong"}</span>
              </div>
              <div className="text-[12px] mt-1.5">
                <span className={isRight ? "text-[#1B7A3D]" : "text-[#B3261E]"}>
                  Jawabanmu {a?.option.text ?? "-"}
                </span>
                <span className="text-[#6E6E73]"> · kunci {key?.text ?? "-"}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3 mt-6">
        <Link href={`/kuis/${params.id}/kerjakan`} className={`btn-secondary ${attemptsUsed >= attempt.quiz.maxAttempts ? "opacity-50 pointer-events-none" : ""}`}>
          Coba Lagi
        </Link>
        <Link href="/nilai" className="btn-primary">Lihat Semua Nilai</Link>
      </div>
    </Shell>
  );
}
