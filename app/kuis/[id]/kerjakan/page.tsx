import { Shell } from "@/components/shell";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { QuizForm } from "@/components/quiz-form";
import { checkQuizAccess, quizLockedMessage } from "@/lib/quiz-access";

export default async function KerjakanKuisPage({ params }: { params: { id: string } }) {
  const user = await requireRole("SISWA");

  const quiz = await prisma.quiz.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      title: true,
      maxAttempts: true,
      classId: true,
      class: { select: { title: true } },
      questions: {
        orderBy: { orderIndex: "asc" },
        // select eksplisit: isCorrect TIDAK diambil.
        select: { id: true, text: true, options: { select: { id: true, text: true } } },
      },
    },
  });
  if (!quiz) notFound();

  const enrolled = await prisma.enrollment.findUnique({
    where: { studentId_classId: { studentId: user.id, classId: quiz.classId } },
  });
  if (!enrolled) notFound();

  // Kuis terkunci sampai semua materi kelas selesai — sama seperti tombol di halaman kelas.
  const access = await checkQuizAccess(quiz.classId, user.id);
  if (!access.unlocked) {
    return (
      <Shell active="nilai" title={quiz.title} crumbs={["Dasbor", "Nilai", quiz.title]}>
        <div className="card max-w-[560px]">
          <h2 className="h2">Kuis belum terbuka</h2>
          <p className="text-sm text-[#6E6E73] mt-2">{quizLockedMessage(access)}</p>
          <Link href={`/kelas/${quiz.classId}`} className="btn-primary mt-4">Kembali ke Kelas</Link>
        </div>
      </Shell>
    );
  }

  // Kuis tanpa soal belum bisa dikerjakan — jangan tampilkan formulir kosong.
  if (quiz.questions.length === 0) {
    return (
      <Shell active="nilai" title={quiz.title} crumbs={["Dasbor", "Nilai", quiz.title]}>
        <div className="card max-w-[560px]">
          <h2 className="h2">Kuis belum punya soal</h2>
          <p className="text-sm text-[#6E6E73] mt-2">
            Guru belum menambahkan soal ke kuis ini. Coba lagi nanti.
          </p>
          <Link href="/kelas" className="btn-primary mt-4">Kembali ke Kelas</Link>
        </div>
      </Shell>
    );
  }

  const count = await prisma.attempt.count({ where: { quizId: quiz.id, studentId: user.id } });
  if (count >= quiz.maxAttempts) {
    return (
      <Shell active="nilai" title={quiz.title} crumbs={["Dasbor", "Nilai", quiz.title]}>
        <div className="card max-w-[560px]">
          <h2 className="h2">Batas percobaan tercapai</h2>
          <p className="text-sm text-[#6E6E73] mt-2">
            Kamu sudah memakai {count} dari {quiz.maxAttempts} percobaan.
          </p>
          <Link href="/nilai" className="btn-primary mt-4">Lihat Nilai</Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell active="nilai" title={quiz.title} crumbs={["Dasbor", "Nilai", quiz.title]}>
      <h2 className="h2">{quiz.title}</h2>
      <p className="text-[13px] text-[#6E6E73] mt-1 mb-5">
        Percobaan {count + 1} dari {quiz.maxAttempts} · {quiz.questions.length} soal · {quiz.class.title}
      </p>
      <QuizForm quizId={quiz.id} questions={quiz.questions} />
    </Shell>
  );
}
