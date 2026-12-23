import { Shell } from "@/components/shell";
import { requireUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, ClipboardCheck, Play, TrendingUp, Users } from "lucide-react";
import { PASSING_SCORE } from "@/lib/quiz-access";

export default async function DashboardPage() {
  const user = await requireUser();

  if (user.role === "GURU") {
    const classes = await prisma.class.findMany({
      where: { teacherId: user.id },
      include: { _count: { select: { enrollments: true, materials: true, quizzes: true } } },
      orderBy: { createdAt: "asc" },
    });
    const studentCount = classes.reduce((s, c) => s + c._count.enrollments, 0);
    const materialCount = classes.reduce((s, c) => s + c._count.materials, 0);
    const quizCount = classes.reduce((s, c) => s + c._count.quizzes, 0);

    // Aktivitas terbaru siswa di kelas guru ini.
    const recent = await prisma.attempt.findMany({
      where: { quiz: { class: { teacherId: user.id } } },
      include: {
        student: { select: { name: true } },
        quiz: { select: { title: true, class: { select: { title: true } } } },
      },
      orderBy: { startedAt: "desc" },
      take: 6,
    });

    // Kelas yang masih perlu dilengkapi guru.
    const needsAttention = classes
      .filter((c) => c._count.materials === 0 || c._count.quizzes === 0)
      .slice(0, 3);

    const firstName = user.name?.trim().split(/\s+/)[0] || "Pak/Bu";

    return (
      <Shell active="dasbor" title="Dasbor" crumbs={["Dasbor"]}>
        {/* Hero kobalt */}
        <section className="cobalt-stage relative overflow-hidden rounded-[18px] text-white p-7 sm:p-9 mb-6">
          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-white/70">Ruang mengajar</p>
              <h2 className="display mt-1 text-[36px] sm:text-[44px] font-extrabold leading-[1.04]">
                Hai, {firstName}.
              </h2>
              <p className="mt-3 max-w-[480px] text-[14px] leading-6 text-white/75">
                {classes.length === 0
                  ? "Mulai dengan membuat kelas pertama, lalu isi materi dan susun kuisnya."
                  : `${studentCount} siswa belajar di ${classes.length} kelasmu. Pantau progres mereka dari sini.`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/kelas/baru" className="btn-primary h-11 px-5 bg-white text-[#0059B8] hover:bg-white/90">
                + Buat kelas
              </Link>
              {classes[0] && (
                <Link
                  href={`/kelas/${classes[0].id}/progres`}
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg border border-white/30 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
                >
                  Lihat progres
                </Link>
              )}
            </div>
          </div>

          <dl className="relative z-10 mt-8 pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-x-8 gap-y-4">
            {[
              { v: classes.length, l: "Kelas" },
              { v: studentCount, l: "Siswa" },
              { v: materialCount, l: "Materi" },
              { v: quizCount, l: "Kuis" },
            ].map((s) => (
              <div key={s.l}>
                <dd className="display text-[28px] font-extrabold leading-none">{s.v}</dd>
                <dt className="mt-1.5 text-[12px] text-white/65">{s.l}</dt>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-6">
          {/* Kelas yang diampu */}
          <section>
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="h3">Kelas yang diampu</h2>
              <span className="text-[12px] text-[#86868B]">{classes.length} kelas</span>
            </div>
            {classes.length === 0 ? (
              <div className="card p-8 text-center">
                <p className="text-sm text-[#6E6E73]">Belum ada kelas. Buat kelas pertamamu.</p>
                <Link href="/kelas/baru" className="btn-primary mt-4">Buat kelas</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {classes.map((c) => (
                  <article key={c.id} className="card p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="display text-[17px] font-bold leading-6 truncate">{c.title}</h3>
                          {(c._count.materials === 0 || c._count.quizzes === 0) && (
                            <span className="pill-pr shrink-0">Perlu dilengkapi</span>
                          )}
                        </div>
                        <p className="text-[12.5px] text-[#6E6E73] mt-0.5 line-clamp-2">{c.description}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#6E6E73]">
                          <span className="inline-flex items-center gap-1">
                            <Users size={13} strokeWidth={1.9} aria-hidden="true" />
                            {c._count.enrollments} siswa
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <BookOpen size={13} strokeWidth={1.9} aria-hidden="true" />
                            {c._count.materials} materi
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <ClipboardCheck size={13} strokeWidth={1.9} aria-hidden="true" />
                            {c._count.quizzes} kuis
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Link href={`/kelas/${c.id}/materi`} className="btn-primary h-9">Materi</Link>
                        <Link href={`/kelas/${c.id}/kuis/baru`} className="btn-secondary h-9">Kuis</Link>
                        <Link href={`/kelas/${c.id}/progres`} className="btn-secondary h-9">Progres</Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <div className="space-y-6">
            {/* Aktivitas terbaru */}
            <section className="card p-5">
              <h2 className="h3 mb-1">Aktivitas siswa</h2>
              <p className="text-[12px] text-[#6E6E73] mb-3">Percobaan kuis terbaru di kelasmu.</p>
              {recent.length === 0 ? (
                <p className="text-sm text-[#6E6E73] py-2">Belum ada siswa yang mengerjakan kuis.</p>
              ) : (
                <ul className="divide-y divide-[#E5E5EA]">
                  {recent.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 py-3">
                      <span
                        aria-hidden="true"
                        className="h-8 w-8 shrink-0 rounded-full bg-[#F5F5F7] text-[#6E6E73] flex items-center justify-center text-[12px] font-semibold"
                      >
                        {a.student.name.trim().charAt(0).toUpperCase() || "?"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-semibold truncate">{a.student.name}</div>
                        <div className="text-[11.5px] text-[#6E6E73] truncate">
                          {a.quiz.title} · {a.quiz.class.title}
                        </div>
                      </div>
                      <span
                        className={`text-[13px] font-bold tabular-nums shrink-0 ${
                          a.score >= PASSING_SCORE ? "text-[#1B7A3D]" : "text-[#B26A00]"
                        }`}
                      >
                        {a.score}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Perlu perhatian */}
            {needsAttention.length > 0 && (
              <section className="card p-5">
                <h2 className="h3 mb-1">Perlu perhatian</h2>
                <p className="text-[12px] text-[#6E6E73] mb-3">Kelas yang belum lengkap.</p>
                <ul className="space-y-2">
                  {needsAttention.map((c) => (
                    <li key={c.id} className="flex items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-semibold truncate">{c.title}</div>
                        <div className="text-[11.5px] text-[#6E6E73]">
                          {c._count.materials === 0 ? "Belum ada materi" : "Belum ada kuis"}
                        </div>
                      </div>
                      <Link
                        href={c._count.materials === 0 ? `/kelas/${c.id}/materi` : `/kelas/${c.id}/kuis/baru`}
                        className="text-[12.5px] font-semibold text-[#0071E3] shrink-0"
                      >
                        Lengkapi
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </Shell>
    );
  }

  // ---- SISWA ----
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: user.id },
    include: {
      class: {
        include: {
          teacher: { select: { name: true } },
          materials: {
            orderBy: { orderIndex: "asc" },
            select: { id: true, title: true },
          },
          _count: { select: { materials: true, quizzes: true } },
        },
      },
    },
    orderBy: { enrolledAt: "asc" },
  });

  const classIds = enrollments.map((e) => e.classId);
  const doneRows = await prisma.progress.findMany({
    where: { studentId: user.id, material: { classId: { in: classIds } } },
    select: { materialId: true, material: { select: { classId: true } } },
  });
  const doneByClass = new Map<string, number>();
  for (const p of doneRows) {
    doneByClass.set(p.material.classId, (doneByClass.get(p.material.classId) ?? 0) + 1);
  }
  const doneCount = doneRows.length;

  const attemptRows = await prisma.attempt.findMany({
    where: { studentId: user.id },
    select: { quizId: true, score: true },
  });
  // "Kuis Dikerjakan" menghitung kuis unik, bukan jumlah percobaan.
  const quizDone = new Set(attemptRows.map((a) => a.quizId)).size;
  const avgScore = attemptRows.length
    ? Math.round(attemptRows.reduce((s, a) => s + a.score, 0) / attemptRows.length)
    : null;

  const openQuizzes = await prisma.quiz.findMany({
    where: { classId: { in: classIds } },
    include: { class: { select: { title: true } }, _count: { select: { questions: true } } },
    orderBy: { createdAt: "desc" },
    take: 4,
  });
  const attemptedQuizIds = new Set(attemptRows.map((a) => a.quizId));

  // "Lanjutkan belajar": kelas yang paling dekat selesai, beserta materi berikutnya.
  const focus = enrollments
    .map((e) => {
      const total = e.class.materials.length;
      const done = doneByClass.get(e.classId) ?? 0;
      const next = e.class.materials[done] ?? null;
      const pct = total === 0 ? 0 : Math.round((done / total) * 100);
      return { e, total, done, next, pct };
    })
    .filter((f) => f.next !== null)
    .sort((a, b) => b.pct - a.pct || b.total - a.total)[0];

  const firstName = user.name?.trim().split(/\s+/)[0] || "Sobat";

  return (
    <Shell active="dasbor" title="Dasbor" crumbs={["Dasbor"]}>
      {/* Hero kobalt — melanjutkan bahasa visual halaman login */}
      <section className="cobalt-stage relative overflow-hidden rounded-[18px] text-white p-7 sm:p-9 mb-6">
        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-white/70">Selamat datang kembali</p>
            <h2 className="display mt-1 text-[36px] sm:text-[44px] font-extrabold leading-[1.04]">
              Hai, {firstName}.
            </h2>
            <p className="mt-3 max-w-[460px] text-[14px] leading-6 text-white/75">
              {focus
                ? `Kelas ${focus.e.class.title} tinggal ${focus.total - focus.done} materi lagi sebelum kuis terbuka.`
                : enrollments.length === 0
                  ? "Belum ada kelas diikuti. Temukan kelas dan mulai belajar hari ini."
                  : "Semua materi di kelasmu sudah tuntas. Kerjakan kuisnya untuk mengukur hasil."}
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-x-8 gap-y-4 shrink-0 lg:text-right">
            <div>
              <dd className="display text-[30px] font-extrabold leading-none">{enrollments.length}</dd>
              <dt className="mt-1.5 text-[12px] text-white/65">Kelas</dt>
            </div>
            <div>
              <dd className="display text-[30px] font-extrabold leading-none">{avgScore ?? "–"}</dd>
              <dt className="mt-1.5 text-[12px] text-white/65">Rata-rata</dt>
            </div>
            <div>
              <dd className="display text-[30px] font-extrabold leading-none">
                {doneCount}
                <span className="text-[18px] font-bold text-white/55">
                  /{enrollments.reduce((s, e) => s + e.class.materials.length, 0)}
                </span>
              </dd>
              <dt className="mt-1.5 text-[12px] text-white/65">Materi selesai</dt>
            </div>
          </dl>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-6">
        <div className="space-y-6">
          {/* Lanjutkan belajar */}
          <div className="card p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="h3">Lanjutkan belajar</h2>
              <Link href="/kelas" className="inline-flex items-center gap-1 text-[13px] text-[#0071E3] font-semibold">
                Semua kelas <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </div>

            {focus ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="display text-[20px] font-bold leading-6 truncate">{focus.e.class.title}</h3>
                    <span className={focus.pct === 100 ? "pill-ok" : "pill-pr"}>
                      {focus.pct === 100 ? "Siap kuis" : `${focus.pct}%`}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#6E6E73] mt-0.5">
                    Guru: {focus.e.class.teacher.name} · {focus.done}/{focus.total} materi selesai
                  </p>
                  <div
                    className="h-1.5 rounded-full bg-[#E5E5EA] mt-3 overflow-hidden"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={focus.pct}
                    aria-label={`Progres ${focus.e.class.title}`}
                  >
                    <div className="h-full bg-[#0071E3]" style={{ width: `${focus.pct}%` }} />
                  </div>
                  <p className="mt-3 text-[13px] text-[#1D1D1F]">
                    <span className="text-[#86868B]">Berikutnya</span>{" "}
                    <span className="font-semibold">{focus.next!.title}</span>
                  </p>
                </div>
                <Link
                  href={`/kelas/${focus.e.classId}?m=${focus.next!.id}`}
                  className="btn-primary h-11 px-5 shrink-0 self-start sm:self-auto"
                >
                  <Play size={15} strokeWidth={2.2} className="mr-2" aria-hidden="true" />
                  Lanjutkan
                </Link>
              </div>
            ) : enrollments.length === 0 ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#6E6E73]">Kamu belum mengikuti kelas apa pun.</p>
                <Link href="/kelas" className="btn-primary h-11 px-5 self-start sm:self-auto">Cari kelas</Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#6E6E73]">
                  Semua materi tuntas. Saatnya mengerjakan kuis di kelasmu.
                </p>
                <Link href="/kelas" className="btn-primary h-11 px-5 self-start sm:self-auto">Lihat kelas</Link>
              </div>
            )}
          </div>

          {/* Kelas berlangsung */}
          <div className="card p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="h3">Kelas berlangsung</h2>
              <Link href="/kelas" className="text-[13px] text-[#0071E3] font-semibold">Lihat semua</Link>
            </div>
            {enrollments.length === 0 ? (
              <p className="text-sm text-[#6E6E73]">
                Belum ikut kelas. <Link href="/kelas" className="text-[#0071E3] font-semibold">Cari kelas</Link>
              </p>
            ) : (
              <div className="space-y-3">
                {enrollments.slice(0, 3).map((e) => {
                  const total = e.class.materials.length;
                  const done = doneByClass.get(e.classId) ?? 0;
                  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                  return (
                    <div
                      key={e.id}
                      className="flex items-center gap-4 rounded-xl border border-[#E5E5EA] p-4"
                    >
                      <span className="h-10 w-10 shrink-0 rounded-[10px] bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
                        <BookOpen size={18} strokeWidth={1.9} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm truncate">{e.class.title}</h3>
                          <span className={pct === 100 ? "pill-ok shrink-0" : "pill-pr shrink-0"}>
                            {pct === 100 ? "Selesai" : `${pct}%`}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#6E6E73] mt-0.5 truncate">
                          {e.class.teacher.name} · {done}/{total} materi
                        </p>
                      </div>
                      <Link
                        href={`/kelas/${e.classId}`}
                        className="btn-secondary h-9 shrink-0"
                        aria-label={`Masuk kelas ${e.class.title}`}
                      >
                        Masuk
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Kuis tersedia */}
        <div className="card p-5 sm:p-6 self-start">
          <div className="flex items-center justify-between mb-4">
            <h2 className="h3">Kuis tersedia</h2>
            <Link href="/nilai" className="text-[13px] text-[#0071E3] font-semibold">Nilai saya</Link>
          </div>
          {openQuizzes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E5E5EA] p-6 text-center">
              <span className="mx-auto h-10 w-10 rounded-full bg-[#F5F5F7] text-[#86868B] flex items-center justify-center">
                <ClipboardCheck size={18} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <p className="text-sm text-[#6E6E73] mt-3">Belum ada kuis di kelasmu.</p>
            </div>
          ) : (
            <ul className="space-y-1">
              {openQuizzes.map((q) => {
                const used = attemptedQuizIds.has(q.id);
                return (
                  <li
                    key={q.id}
                    className="flex items-center gap-3 rounded-lg px-1 py-3 border-b border-[#E5E5EA] last:border-0"
                  >
                    <span
                      className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center ${
                        used ? "bg-[#E6F4EA] text-[#1B7A3D]" : "bg-[#F5F5F7] text-[#6E6E73]"
                      }`}
                      aria-hidden="true"
                    >
                      {used ? <Check size={15} strokeWidth={2.4} /> : <ClipboardCheck size={15} strokeWidth={1.9} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold truncate">{q.title}</div>
                      <div className="text-[12px] text-[#6E6E73] truncate">
                        {q.class.title} · {q._count.questions} soal
                      </div>
                    </div>
                    <Link href={`/kuis/${q.id}/kerjakan`} className="btn-primary h-9 shrink-0">
                      {used ? "Ulangi" : "Kerjakan"}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-4 flex items-center gap-2 text-[12px] text-[#6E6E73]">
            <TrendingUp size={14} strokeWidth={1.9} aria-hidden="true" className="text-[#0071E3]" />
            {quizDone} kuis sudah kamu kerjakan
          </div>
        </div>
      </div>
    </Shell>
  );
}

