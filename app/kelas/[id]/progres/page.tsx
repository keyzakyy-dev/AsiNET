import Link from "next/link";
import { ClipboardCheck, Medal, TrendingUp, Users } from "lucide-react";
import { Shell } from "@/components/shell";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { PASSING_SCORE } from "@/lib/quiz-access";

/** Warna skor mengikuti ambang lulus yang sama dengan halaman hasil dan nilai. */
function scoreTone(score: number | null) {
  if (score == null) return { text: "text-[#86868B]", bg: "bg-[#F5F5F7]" };
  if (score >= PASSING_SCORE) return { text: "text-[#1B7A3D]", bg: "bg-[#E6F4EA]" };
  return { text: "text-[#B26A00]", bg: "bg-[#FFF3D6]" };
}

export default async function ProgresSiswaPage({ params }: { params: { id: string } }) {
  const user = await requireRole("GURU");

  const kelas = await prisma.class.findFirst({
    where: { id: params.id, teacherId: user.id },
    include: {
      materials: { select: { id: true }, orderBy: { orderIndex: "asc" } },
      enrollments: {
        include: {
          student: { select: { id: true, name: true, email: true } },
        },
        orderBy: { enrolledAt: "asc" },
      },
    },
  });
  if (!kelas) notFound();

  const materialIds = kelas.materials.map((m) => m.id);
  const studentIds = kelas.enrollments.map((e) => e.studentId);

  const [progressRows, attemptRows] = await Promise.all([
    prisma.progress.findMany({
      where: { studentId: { in: studentIds }, materialId: { in: materialIds } },
      select: { studentId: true, materialId: true },
    }),
    prisma.attempt.groupBy({
      by: ["studentId"],
      where: { studentId: { in: studentIds }, quiz: { classId: kelas.id } },
      _avg: { score: true },
      _count: { id: true },
    }),
  ]);

  const doneByStudent = new Map<string, number>();
  for (const p of progressRows) {
    doneByStudent.set(p.studentId, (doneByStudent.get(p.studentId) ?? 0) + 1);
  }
  const attemptByStudent = new Map(attemptRows.map((a) => [a.studentId, a]));

  const totalAttempts = attemptRows.reduce((s, a) => s + a._count.id, 0);
  const avgScore = totalAttempts
    ? Math.round(attemptRows.reduce((s, a) => s + (a._avg.score ?? 0) * a._count.id, 0) / totalAttempts)
    : 0;
  const totalDone = progressRows.length;
  const totalPossible = studentIds.length * materialIds.length;
  const pctDone = totalPossible ? Math.round((totalDone / totalPossible) * 100) : 0;

  const rows = kelas.enrollments.map((e) => {
    const done = doneByStudent.get(e.studentId) ?? 0;
    const att = attemptByStudent.get(e.studentId);
    const score = att?._avg.score != null ? Math.round(att._avg.score) : null;
    const attempts = att?._count.id ?? 0;
    const pct = materialIds.length === 0 ? 0 : Math.round((done / materialIds.length) * 100);
    const complete = materialIds.length > 0 && done === materialIds.length;
    return { e, done, pct, score, attempts, complete };
  });

  const finished = rows.filter((r) => r.complete).length;
  const needAttention = rows.filter((r) => !r.complete || (r.score != null && r.score < PASSING_SCORE)).length;
  const scored = rows.filter((r) => r.score != null);
  const topScore = scored.length ? Math.max(...scored.map((r) => r.score as number)) : null;

  return (
    <Shell active="progres" title="Progres Siswa" crumbs={["Dasbor", "Kelas", kelas.title, "Progres"]}>
      <header className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="min-w-0">
          <p className="text-[12.5px] text-[#86868B] truncate">{kelas.title}</p>
          <h2 className="display text-[26px] sm:text-[30px] font-extrabold leading-tight text-[#1D1D1F]">
            Progres siswa
          </h2>
          <p className="text-[13px] text-[#6E6E73] mt-1">
            {studentIds.length} siswa · {materialIds.length} materi · {totalAttempts} pengerjaan kuis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/kelas/${kelas.id}/materi`} className="btn-secondary h-10">Kelola materi</Link>
          <Link href={`/kelas/${kelas.id}/kuis/baru`} className="btn-secondary h-10">Kelola kuis</Link>
        </div>
      </header>

      {/* Ringkasan: satu baris statistik, bukan tiga kartu besar seragam */}
      <section className="card p-0 mb-6 overflow-hidden">
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#E5E5EA]">
          <div className="bg-white px-5 py-4 flex items-center gap-3">
            <span className="h-9 w-9 shrink-0 rounded-lg bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
              <Users size={16} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <dt className="text-[11.5px] text-[#86868B]">Siswa terdaftar</dt>
              <dd className="display text-[20px] font-bold leading-6 tabular-nums">{studentIds.length}</dd>
            </div>
          </div>
          <div className="bg-white px-5 py-4 flex items-center gap-3">
            <span className="h-9 w-9 shrink-0 rounded-lg bg-[#E6F4EA] text-[#1B7A3D] flex items-center justify-center">
              <Medal size={16} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <dt className="text-[11.5px] text-[#86868B]">Rata-rata skor</dt>
              <dd className="display text-[20px] font-bold leading-6 tabular-nums">
                {avgScore}
                {topScore != null && (
                  <span className="ml-1.5 text-[11.5px] font-medium text-[#86868B]">tertinggi {topScore}</span>
                )}
              </dd>
            </div>
          </div>
          <div className="bg-white px-5 py-4 flex items-center gap-3">
            <span className="h-9 w-9 shrink-0 rounded-lg bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
              <TrendingUp size={16} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <dt className="text-[11.5px] text-[#86868B]">Materi selesai</dt>
              <dd className="display text-[20px] font-bold leading-6 tabular-nums">
                {pctDone}%
                <span className="ml-1.5 text-[11.5px] font-medium text-[#86868B]">
                  {totalDone}/{totalPossible}
                </span>
              </dd>
            </div>
          </div>
          <div className="bg-white px-5 py-4 flex items-center gap-3">
            <span className="h-9 w-9 shrink-0 rounded-lg bg-[#F5F5F7] text-[#6E6E73] flex items-center justify-center">
              <ClipboardCheck size={16} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <dt className="text-[11.5px] text-[#86868B]">Perlu perhatian</dt>
              <dd className="display text-[20px] font-bold leading-6 tabular-nums">
                {needAttention}
                <span className="ml-1.5 text-[11.5px] font-medium text-[#86868B]">{finished} tuntas</span>
              </dd>
            </div>
          </div>
        </dl>
      </section>

      <section className="card p-0 overflow-hidden">
        {kelas.enrollments.length === 0 ? (
          <div className="p-10 text-center">
            <span className="mx-auto h-12 w-12 rounded-full bg-[#F5F5F7] text-[#86868B] flex items-center justify-center">
              <Users size={20} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <p className="mt-3 text-[14px] font-semibold text-[#1D1D1F]">Belum ada siswa terdaftar.</p>
            <p className="mx-auto mt-1 max-w-[360px] text-[12.5px] text-[#6E6E73]">
              Bagikan kelas ini agar siswa bisa bergabung, lalu progres mereka muncul di sini.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
            <table className="table">
              <thead>
                <tr className="border-b border-[#E5E5EA]">
                  <th className="pl-5">Siswa</th>
                  <th className="w-[220px]">Materi selesai</th>
                  <th className="w-[130px] text-right">Skor rata-rata</th>
                  <th className="w-[90px] text-right">Pengerjaan</th>
                  <th className="w-[120px] pr-5">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ e, done, pct, score, attempts, complete }) => {
                  const tone = scoreTone(score);
                  return (
                    <tr key={e.id}>
                      <td className="pl-5">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="h-8 w-8 shrink-0 rounded-full bg-[#F5F5F7] text-[#6E6E73] flex items-center justify-center text-[12px] font-bold"
                            aria-hidden="true"
                          >
                            {e.student.name.slice(0, 1).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold truncate">{e.student.name}</p>
                            <p className="text-[11.5px] text-[#86868B] truncate">{e.student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div
                            className="h-1.5 flex-1 rounded-full bg-[#E5E5EA] overflow-hidden"
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={pct}
                            aria-label={`Materi selesai ${e.student.name}`}
                          >
                            <div
                              className={`h-full ${complete ? "bg-[#1B7A3D]" : "bg-[#0071E3]"}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[12px] text-[#6E6E73] tabular-nums shrink-0 w-[42px] text-right">
                            {done}/{materialIds.length}
                          </span>
                        </div>
                      </td>
                      <td className="text-right">
                        <span
                          className={`inline-flex items-center justify-end rounded-md px-2 py-0.5 text-[13px] font-bold tabular-nums ${tone.text} ${tone.bg}`}
                        >
                          {score ?? "–"}
                        </span>
                      </td>
                      <td className="text-right text-[12.5px] text-[#6E6E73] tabular-nums">
                        {attempts > 0 ? `${attempts}×` : "–"}
                      </td>
                      <td className="pr-5">
                        <span className={complete ? "pill-ok" : "pill-nd"}>{complete ? "Selesai" : "Belum"}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
            {/* Mobile: kartu bertumpuk, pola sama dengan /nilai */}
            <ul className="md:hidden">
            {rows.map(({ e, done, pct, score, attempts, complete }) => {
              const tone = scoreTone(score);
              return (
                <li key={e.id} className="p-4 border-b border-[#E5E5EA] last:border-b-0">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-8 w-8 shrink-0 rounded-full bg-[#F5F5F7] text-[#6E6E73] flex items-center justify-center text-[12px] font-bold"
                      aria-hidden="true"
                    >
                      {e.student.name.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[14px] truncate">{e.student.name}</p>
                      <p className="text-[11.5px] text-[#86868B] truncate">{e.student.email}</p>
                    </div>
                    <span className={`shrink-0 ${complete ? "pill-ok" : "pill-nd"}`}>
                      {complete ? "Selesai" : "Belum"}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11.5px] text-[#86868B] mb-1.5">
                      <span>Materi selesai</span>
                      <span className="tabular-nums text-[#6E6E73]">
                        {done}/{materialIds.length}
                      </span>
                    </div>
                    <div
                      className="h-1.5 rounded-full bg-[#E5E5EA] overflow-hidden"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={pct}
                      aria-label={`Materi selesai ${e.student.name}`}
                    >
                      <div
                        className={`h-full ${complete ? "bg-[#1B7A3D]" : "bg-[#0071E3]"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-6 text-[12px] text-[#6E6E73]">
                    <span className="flex items-center gap-2">
                      Skor rata-rata
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[13px] font-bold tabular-nums ${tone.text} ${tone.bg}`}
                      >
                        {score ?? "–"}
                      </span>
                    </span>
                    <span className="flex items-center gap-2">
                      Pengerjaan
                      <span className="tabular-nums font-medium text-[#1D1D1F]">
                        {attempts > 0 ? `${attempts}×` : "–"}
                      </span>
                    </span>
                  </div>
                </li>
              );
            })}
            </ul>
          </>
        )}
      </section>

      {rows.length > 0 && materialIds.length > 0 && (
        <p className="flex items-start gap-2 text-[12px] text-[#6E6E73] mt-3">
          <TrendingUp size={14} strokeWidth={1.9} className="mt-0.5 shrink-0 text-[#0071E3]" aria-hidden="true" />
          Skor rata-rata dari seluruh pengerjaan kuis siswa di kelas ini. Lulus jika skor ≥ {PASSING_SCORE}.
        </p>
      )}
    </Shell>
  );
}
