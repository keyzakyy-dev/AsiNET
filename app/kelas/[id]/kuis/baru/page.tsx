import Link from "next/link";
import { Check, ClipboardCheck, HelpCircle, Plus } from "lucide-react";
import { Shell } from "@/components/shell";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { QuizCreateForm } from "@/components/quiz-create-form";
import { QuestionForm } from "@/components/question-form";
import { ClassPicker } from "@/components/class-picker";

export default async function BuatKuisPage({ params, searchParams }: { params: { id: string }; searchParams: { quiz?: string } }) {
  const user = await requireRole("GURU");

  const [kelas, pilihanKelas] = await Promise.all([
    prisma.class.findFirst({
      where: { id: params.id, teacherId: user.id },
      include: {
        quizzes: { orderBy: { createdAt: "asc" }, include: { _count: { select: { questions: true } } } },
      },
    }),
    prisma.class.findMany({
      where: { teacherId: user.id },
      orderBy: { createdAt: "asc" },
      select: { id: true, title: true },
    }),
  ]);
  if (!kelas) notFound();

  const activeQuiz = searchParams.quiz
    ? await prisma.quiz.findFirst({
        where: { id: searchParams.quiz, classId: kelas.id },
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
            include: { options: { select: { id: true, text: true, isCorrect: true } } },
          },
        },
      })
    : null;

  const totalQuestions = kelas.quizzes.reduce((sum, q) => sum + q._count.questions, 0);

  return (
    <Shell active="kuis" title="Buat Kuis" crumbs={["Dasbor", "Kuis", kelas.title, "Baru"]}>
      <header className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h2 className="display text-[26px] sm:text-[30px] font-extrabold leading-tight text-[#1D1D1F]">
            Kuis kelas
          </h2>
          <p className="text-[13px] text-[#6E6E73] mt-1">
            {kelas.quizzes.length} kuis · {totalQuestions} soal
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ClassPicker classes={pilihanKelas} currentId={kelas.id} section="kuis" />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
        {/* Kiri: soal kuis terpilih + form tambah soal */}
        <section className="space-y-5 min-w-0">
          {activeQuiz ? (
            <>
              <article className="card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[12px] text-[#86868B]">Kuis terpilih</p>
                    <h3 className="display text-[22px] font-bold leading-7 mt-0.5">{activeQuiz.title}</h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="pill-nd">{activeQuiz.questions.length} soal</span>
                    <span className="pill-nd">maks {activeQuiz.maxAttempts}× percobaan</span>
                  </div>
                </div>

                {activeQuiz.questions.length === 0 ? (
                  <div className="mt-5 rounded-xl border border-dashed border-[#E5E5EA] px-5 py-8 text-center">
                    <span className="mx-auto h-11 w-11 rounded-full bg-[#F5F5F7] text-[#86868B] flex items-center justify-center">
                      <HelpCircle size={19} strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <p className="mt-2.5 text-sm text-[#6E6E73]">
                      Kuis ini belum punya soal. Tambahkan soal pertama lewat form di bawah.
                    </p>
                  </div>
                ) : (
                  <ol className="mt-5 space-y-2.5">
                    {activeQuiz.questions.map((q, i) => (
                      <li key={q.id} className="rounded-xl border border-[#E5E5EA] p-4">
                        <div className="flex items-start gap-3">
                          <span
                            className="h-7 w-7 shrink-0 rounded-lg bg-[#F5F5F7] text-[#6E6E73] flex items-center justify-center text-[12px] font-bold tabular-nums"
                            aria-hidden="true"
                          >
                            {i + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] font-semibold leading-5">{q.text}</p>
                            <ul className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {q.options.map((o, oi) => (
                                <li
                                  key={o.id}
                                  className={`flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] ${
                                    o.isCorrect
                                      ? "bg-[#E6F4EA] text-[#1B7A3D] font-semibold"
                                      : "bg-[#F5F5F7] text-[#6E6E73]"
                                  }`}
                                >
                                  <span className="font-bold" aria-hidden="true">{String.fromCharCode(65 + oi)}</span>
                                  <span className="flex-1 min-w-0">{o.text}</span>
                                  {o.isCorrect && (
                                    <>
                                      <span className="sr-only">jawaban benar</span>
                                      <Check size={13} strokeWidth={2.6} className="mt-0.5 shrink-0" aria-hidden="true" />
                                    </>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </article>

              <div className="card p-5 sm:p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="h3">Tambah soal</h3>
                  <span className="inline-flex items-center gap-1 text-[12px] text-[#86868B]">
                    <Plus size={13} strokeWidth={2} aria-hidden="true" />
                    Masuk ke {activeQuiz.title}
                  </span>
                </div>
                <p className="text-[12.5px] text-[#6E6E73] mt-1 mb-4">
                  Pilih satu jawaban benar, lalu simpan. Soal baru ditaruh di urutan terakhir.
                </p>
                <QuestionForm quizId={activeQuiz.id} />
              </div>
            </>
          ) : (
            <div className="card p-8 text-center">
              <span className="mx-auto h-12 w-12 rounded-full bg-[#F5F5F7] text-[#86868B] flex items-center justify-center">
                <ClipboardCheck size={20} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <p className="mt-3 text-[14px] font-semibold text-[#1D1D1F]">
                {kelas.quizzes.length > 0 ? "Pilih kuis untuk mulai menulis soal." : "Kelas ini belum punya kuis."}
              </p>
              <p className="mx-auto mt-1 max-w-[380px] text-[12.5px] text-[#6E6E73]">
                {kelas.quizzes.length > 0
                  ? "Klik salah satu kuis di panel kanan. Soal dan kunci jawabannya akan tampil di sini."
                  : "Buat kuis pertama lewat panel kanan, lalu tambahkan soal-soalnya di halaman ini."}
              </p>
            </div>
          )}
        </section>

        {/* Kanan: daftar kuis + form kuis baru */}
        <aside className="space-y-4 lg:sticky lg:top-[88px] min-w-0">
          <section className="card p-5">
            <div className="flex items-baseline justify-between gap-3 mb-3">
              <h3 className="h3">Kuis di kelas ini</h3>
              <span className="text-[12px] text-[#86868B] tabular-nums">{kelas.quizzes.length}</span>
            </div>
            {kelas.quizzes.length > 0 ? (
              <ol className="space-y-0.5">
                {kelas.quizzes.map((q, i) => {
                  const active = activeQuiz?.id === q.id;
                  return (
                    <li key={q.id}>
                      <Link
                        href={`/kelas/${kelas.id}/kuis/baru?quiz=${q.id}`}
                        aria-current={active ? "true" : undefined}
                        className={`flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/40 ${
                          active
                            ? "bg-[#0071E3]/[0.08] text-[#0071E3] font-semibold"
                            : "text-[#1D1D1F] hover:bg-[#F5F5F7]"
                        }`}
                      >
                        <span
                          className={`h-6 w-6 shrink-0 rounded-full flex items-center justify-center text-[11px] font-bold ${
                            active ? "bg-[#0071E3] text-white" : "bg-[#F5F5F7] text-[#6E6E73]"
                          }`}
                          aria-hidden="true"
                        >
                          {i + 1}
                        </span>
                        <span className="flex-1 truncate">{q.title}</span>
                        <span className="text-[11px] text-[#86868B] shrink-0 tabular-nums">
                          {q._count.questions} soal
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="text-[12.5px] text-[#6E6E73]">Belum ada kuis. Buat yang pertama di bawah.</p>
            )}
          </section>

          <section className="card p-5">
            <h3 className="h3">Kuis baru</h3>
            <p className="text-[12.5px] text-[#6E6E73] mt-1 mb-4">
              Kuis langsung terbuka untuk siswa setelah semua materi selesai.
            </p>
            <QuizCreateForm classId={kelas.id} />
          </section>
        </aside>
      </div>
    </Shell>
  );
}
