import { Shell } from "@/components/shell";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, RotateCcw, Target } from "lucide-react";
import { PASSING_SCORE } from "@/lib/quiz-access";



function formatDate(d: Date) {
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

export default async function NilaiPage() {
  const user = await requireRole("SISWA");

  const attempts = await prisma.attempt.findMany({
    where: { studentId: user.id },
    include: { quiz: { select: { title: true, maxAttempts: true, class: { select: { title: true } } } } },
    orderBy: { startedAt: "desc" },
  });

  const avg = attempts.length ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length) : 0;

  // Sisa percobaan dihitung per kuis (maxAttempts − percobaan terakhir), bukan per attempt.
  const byQuiz = new Map<
    string,
    { title: string; classTitle: string; maxAttempts: number; latest: number; best: number }
  >();
  for (const a of attempts) {
    const cur = byQuiz.get(a.quizId);
    if (!cur) {
      byQuiz.set(a.quizId, {
        title: a.quiz.title,
        classTitle: a.quiz.class.title,
        maxAttempts: a.quiz.maxAttempts,
        latest: a.attemptNo,
        best: a.score,
      });
    } else {
      cur.latest = Math.max(cur.latest, a.attemptNo);
      cur.best = Math.max(cur.best, a.score);
    }
  }
  const quizRows = Array.from(byQuiz.entries()).map(([id, v]) => ({
    id,
    ...v,
    left: Math.max(0, v.maxAttempts - v.latest),
  }));
  const sisaPercobaan = quizRows.reduce((s, r) => s + r.left, 0);
  const kuisUnik = quizRows.length;
  const lulus = quizRows.filter((r) => r.best >= PASSING_SCORE).length;

  return (
    <Shell active="nilai" title="Nilai" crumbs={["Dasbor", "Nilai & Riwayat"]}>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="display text-[26px] sm:text-[30px] font-extrabold leading-tight text-[#1D1D1F]">
            Nilai &amp; Riwayat
          </h2>
          <p className="text-[13px] text-[#6E6E73] mt-1">
            Semua percobaan kuis yang pernah kamu kerjakan.
          </p>
        </div>
        <Link href="/kelas" className="inline-flex items-center gap-1.5 text-[13px] text-[#0071E3] font-semibold">
          Cari kelas <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
        </Link>
      </div>

      {/* Ringkasan: angka besar dipisah garis, bukan tiga kartu seragam */}
      <section className="card px-6 py-5 mb-6">
        <dl className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E5EA]">
          <div className="py-3 sm:py-0 sm:pr-6">
            <dt className="flex items-center gap-1.5 text-[12.5px] text-[#6E6E73]">
              <Target size={14} strokeWidth={1.9} aria-hidden="true" className="text-[#0071E3]" />
              Rata-rata nilai
            </dt>
            <dd className="display text-[34px] font-extrabold leading-none mt-1.5">{avg}</dd>
            <div
              className="mt-2.5 h-1.5 rounded-full bg-[#E5E5EA] overflow-hidden max-w-[220px]"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={avg}
              aria-label="Rata-rata nilai"
            >
              <div
                className={`h-full ${avg >= PASSING_SCORE ? "bg-[#1B7A3D]" : "bg-[#0071E3]"}`}
                style={{ width: `${avg}%` }}
              />
            </div>
          </div>
          <div className="py-3 sm:py-0 sm:px-6">
            <dt className="flex items-center gap-1.5 text-[12.5px] text-[#6E6E73]">
              <ClipboardCheck size={14} strokeWidth={1.9} aria-hidden="true" className="text-[#0071E3]" />
              Kuis dikerjakan
            </dt>
            <dd className="display text-[34px] font-extrabold leading-none mt-1.5">{kuisUnik}</dd>
            <p className="text-[12px] text-[#6E6E73] mt-2">
              {lulus} lulus · {kuisUnik - lulus} belum
            </p>
          </div>
          <div className="py-3 sm:py-0 sm:pl-6">
            <dt className="flex items-center gap-1.5 text-[12.5px] text-[#6E6E73]">
              <RotateCcw size={14} strokeWidth={1.9} aria-hidden="true" className="text-[#0071E3]" />
              Percobaan tersisa
            </dt>
            <dd className="display text-[34px] font-extrabold leading-none mt-1.5">{sisaPercobaan}</dd>
            <p className="text-[12px] text-[#6E6E73] mt-2">di {kuisUnik} kuis</p>
          </div>
        </dl>
      </section>

      {attempts.length === 0 ? (
        <div className="card p-10 text-center">
          <span className="mx-auto h-12 w-12 rounded-full bg-[#F5F5F7] text-[#86868B] flex items-center justify-center">
            <ClipboardCheck size={20} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm text-[#6E6E73]">Belum ada riwayat. Kerjakan kuis pertamamu.</p>
          <Link href="/kelas" className="btn-primary mt-4">Ke daftar kelas</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          {/* Riwayat */}
          <section>
            <div className="flex items-baseline justify-between mb-3">
              <h3 className="h3">Riwayat percobaan</h3>
              <span className="text-[12px] text-[#86868B]">{attempts.length} percobaan</span>
            </div>

            {/* Desktop: tabel */}
            <div className="card p-0 overflow-hidden hidden md:block">
              <table className="table">
                <thead>
                  <tr className="border-b border-[#E5E5EA]">
                    <th className="pl-5">Kuis</th>
                    <th>Tanggal</th>
                    <th>Percobaan</th>
                    <th className="w-[180px]">Skor</th>
                    <th className="pr-5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((a) => {
                    const ok = a.score >= PASSING_SCORE;
                    return (
                      <tr key={a.id}>
                        <td className="pl-5">
                          <div className="font-semibold">{a.quiz.title}</div>
                          <div className="text-[12px] text-[#6E6E73]">{a.quiz.class.title}</div>
                        </td>
                        <td className="text-[#6E6E73]">{formatDate(a.startedAt)}</td>
                        <td className="text-[#6E6E73]">
                          {a.attemptNo} / {a.quiz.maxAttempts}
                        </td>
                        <td>
                          <div className="flex items-center gap-2.5">
                            <div className="h-1.5 w-24 rounded-full bg-[#E5E5EA] overflow-hidden">
                              <div
                                className={`h-full ${ok ? "bg-[#1B7A3D]" : "bg-[#B26A00]"}`}
                                style={{ width: `${a.score}%` }}
                              />
                            </div>
                            <span className={`font-semibold tabular-nums ${ok ? "text-[#1B7A3D]" : "text-[#B26A00]"}`}>
                              {a.score}
                            </span>
                          </div>
                        </td>
                        <td className="pr-5">
                          <span className={ok ? "pill-ok" : "pill-pr"}>{ok ? "Lulus" : "Belum"}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile: kartu bertumpuk */}
            <ul className="space-y-2.5 md:hidden">
              {attempts.map((a) => {
                const ok = a.score >= PASSING_SCORE;
                return (
                  <li key={a.id} className="card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm truncate">{a.quiz.title}</div>
                        <div className="text-[12px] text-[#6E6E73] truncate">
                          {a.quiz.class.title} · {formatDate(a.startedAt)}
                        </div>
                      </div>
                      <span className={`shrink-0 ${ok ? "pill-ok" : "pill-pr"}`}>{ok ? "Lulus" : "Belum"}</span>
                    </div>
                    <div className="mt-3 flex items-center gap-2.5">
                      <div className="h-1.5 flex-1 rounded-full bg-[#E5E5EA] overflow-hidden">
                        <div
                          className={`h-full ${ok ? "bg-[#1B7A3D]" : "bg-[#B26A00]"}`}
                          style={{ width: `${a.score}%` }}
                        />
                      </div>
                      <span className={`text-[13px] font-semibold tabular-nums ${ok ? "text-[#1B7A3D]" : "text-[#B26A00]"}`}>
                        {a.score}
                      </span>
                      <span className="text-[11.5px] text-[#86868B]">
                        {a.attemptNo}/{a.quiz.maxAttempts}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Sisa percobaan per kuis */}
          <aside className="card p-5 lg:sticky lg:top-[88px]">
            <div className="flex items-baseline justify-between mb-4">
              <h3 className="h3">Sisa percobaan</h3>
              <span className="text-[12px] text-[#86868B]">{sisaPercobaan} total</span>
            </div>
            <ul className="space-y-3.5">
              {quizRows.map((q) => {
                const used = q.maxAttempts - q.left;
                const pctUsed = q.maxAttempts === 0 ? 0 : Math.round((used / q.maxAttempts) * 100);
                return (
                  <li key={q.id}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[13px] font-medium truncate">{q.title}</span>
                      <span
                        className={`text-[12px] font-semibold shrink-0 ${
                          q.left === 0 ? "text-[#B26A00]" : "text-[#6E6E73]"
                        }`}
                      >
                        {q.left === 0 ? "Habis" : `${q.left} lagi`}
                      </span>
                    </div>
                    <div className="mt-2 h-1 rounded-full bg-[#E5E5EA] overflow-hidden">
                      <div
                        className={`h-full ${q.left === 0 ? "bg-[#B26A00]" : "bg-[#0071E3]"}`}
                        style={{ width: `${pctUsed}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      )}
    </Shell>
  );
}
