import { Shell } from "@/components/shell";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Check, ClipboardCheck, FileText, Lock, PlayCircle } from "lucide-react";
import { MarkDoneButton } from "@/components/mark-done-button";

export default async function KelasDetailPage({ params, searchParams }: { params: { id: string }; searchParams: { m?: string } }) {
  const user = await requireRole("SISWA");

  const kelas = await prisma.class.findUnique({
    where: { id: params.id },
    include: {
      teacher: { select: { name: true } },
      materials: { orderBy: { orderIndex: "asc" } },
      quizzes: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!kelas) notFound();

  const enrolled = await prisma.enrollment.findUnique({
    where: { studentId_classId: { studentId: user.id, classId: kelas.id } },
  });
  if (!enrolled) notFound();

  const progress = await prisma.progress.findMany({
    where: { studentId: user.id, material: { classId: kelas.id } },
    select: { materialId: true },
  });
  const doneSet = new Set(progress.map((p) => p.materialId));

  const selected = kelas.materials.find((m) => m.id === searchParams.m) ?? kelas.materials[0] ?? null;
  const selectedIndex = selected ? kelas.materials.findIndex((m) => m.id === selected.id) : -1;
  const doneCount = kelas.materials.filter((m) => doneSet.has(m.id)).length;
  const total = kelas.materials.length;
  const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  const allDone = total > 0 && doneCount === total;
  // Materi dikerjakan berurutan: materi terpilih hanya bisa ditandai selesai
  // bila semua materi sebelumnya sudah selesai.
  const earlierDone =
    selectedIndex >= 0 && kelas.materials.slice(0, selectedIndex).every((m) => doneSet.has(m.id));
  const canMarkSelected = earlierDone;

  return (
    <Shell active="kelas-saya" title={kelas.title} crumbs={["Dasbor", "Kelas Saya", kelas.title]}>
      {/* Header kelas: judul, guru, progres — tanpa kartu dekoratif */}
      <section className="mb-6">
        <h2 className="display text-[26px] sm:text-[30px] font-extrabold leading-tight text-[#1D1D1F]">{kelas.title}</h2>
        <p className="text-[13px] text-[#6E6E73] mt-1">
          Guru: {kelas.teacher.name} · {kelas.quizzes.length} kuis
        </p>
        <div className="mt-3 flex items-center gap-3 max-w-[420px]">
          <div
            className="h-1.5 flex-1 rounded-full bg-[#E5E5EA] overflow-hidden"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-label="Progres materi kelas"
          >
            <div
              className={`h-full ${allDone ? "bg-[#1B7A3D]" : "bg-[#0071E3]"}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[12px] text-[#6E6E73] shrink-0">{doneCount}/{total} selesai</span>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-6 items-start">
        {/* Kiri: daftar materi */}
        <nav aria-label="Daftar materi" className="card p-2.5 xl:sticky xl:top-[88px]">
          <h3 className="h3 px-2.5 py-2">Materi</h3>
          <ol className="space-y-0.5">
            {kelas.materials.map((m, i) => {
              const active = selected?.id === m.id;
              const done = doneSet.has(m.id);
              return (
                <li key={m.id}>
                  <Link
                    href={`/kelas/${kelas.id}?m=${m.id}`}
                    aria-current={active ? "true" : undefined}
                    className={`flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/40 ${
                      active
                        ? "bg-[#0071E3]/[0.08] text-[#0071E3] font-semibold"
                        : "text-[#1D1D1F] hover:bg-[#F5F5F7]"
                    }`}
                  >
                    <span
                      className={`h-6 w-6 shrink-0 rounded-full flex items-center justify-center text-[11px] font-bold ${
                        done
                          ? "bg-[#E6F4EA] text-[#1B7A3D]"
                          : active
                            ? "bg-[#0071E3] text-white"
                            : "bg-[#F5F5F7] text-[#6E6E73]"
                      }`}
                      aria-hidden="true"
                    >
                      {done ? <Check size={13} strokeWidth={2.6} /> : i + 1}
                    </span>
                    <span className="flex-1 truncate">{m.title}</span>
                    <span className="text-[11px] text-[#86868B] inline-flex items-center gap-1 shrink-0">
                      {m.videoUrl ? (
                        <>
                          <PlayCircle size={12} strokeWidth={1.9} aria-hidden="true" /> Video
                        </>
                      ) : (
                        <>
                          <FileText size={12} strokeWidth={1.9} aria-hidden="true" /> Teks
                        </>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          {kelas.materials.length === 0 && (
            <p className="text-sm text-[#6E6E73] px-2.5 py-2">Guru belum menambahkan materi.</p>
          )}
        </nav>

        {/* Kanan: materi terpilih + kuis */}
        <div className="space-y-5 min-w-0">
          {selected ? (
            <>
              <article className="card p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[12px] text-[#86868B]">Materi {selectedIndex + 1} dari {total}</p>
                    <h3 className="display text-[22px] font-bold leading-7 mt-0.5">{selected.title}</h3>
                  </div>
                  {doneSet.has(selected.id) && <span className="pill-ok shrink-0">Selesai</span>}
                </div>

                {selected.videoUrl && (
                  <a
                    href={selected.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 aspect-video w-full rounded-xl bg-[#1D1D1F] flex flex-col items-center justify-center gap-2 text-white/80 hover:text-white transition-colors"
                  >
                    <PlayCircle size={36} strokeWidth={1.5} aria-hidden="true" />
                    <span className="text-[13px]">Tonton video materi</span>
                    <span className="text-[11px] text-white/45 max-w-[80%] truncate">{selected.videoUrl}</span>
                  </a>
                )}

                <div className="mt-5 max-w-[70ch] text-[14.5px] whitespace-pre-wrap leading-7 text-[#1D1D1F]">
                  {selected.content}
                </div>

                <div className="mt-6 pt-4 border-t border-[#E5E5EA] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[12px] text-[#6E6E73]">{doneCount}/{total} materi selesai</span>
                  <div className="flex items-center gap-2">
                    {selectedIndex > 0 && (
                      <Link
                        href={`/kelas/${kelas.id}?m=${kelas.materials[selectedIndex - 1].id}`}
                        className="btn-secondary h-10"
                      >
                        Sebelumnya
                      </Link>
                    )}
                    {selectedIndex < total - 1 && (
                      <Link
                        href={`/kelas/${kelas.id}?m=${kelas.materials[selectedIndex + 1].id}`}
                        className="btn-secondary h-10"
                      >
                        Berikutnya
                      </Link>
                    )}
                    {!doneSet.has(selected.id) && !canMarkSelected ? (
                      <span
                        className="btn-secondary h-10 opacity-50 cursor-not-allowed"
                        aria-disabled="true"
                        title="Selesaikan materi sebelumnya dulu"
                      >
                        Tandai Selesai
                      </span>
                    ) : (
                      <MarkDoneButton materialId={selected.id} done={doneSet.has(selected.id)} />
                    )}
                  </div>
                </div>
              </article>

              <section className="card p-6">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="h3">Kuis kelas ini</h3>
                  {!allDone && (
                    <span className="inline-flex items-center gap-1 text-[12px] text-[#B26A00]">
                      <Lock size={12} strokeWidth={2} aria-hidden="true" />
                      Terkunci
                    </span>
                  )}
                </div>
                <p className="text-[12.5px] text-[#6E6E73] mb-4">
                  {allDone
                    ? "Semua materi tuntas — kuis sudah bisa dikerjakan."
                    : "Kuis terbuka setelah semua materi ditandai selesai."}
                </p>
                {kelas.quizzes.length === 0 ? (
                  <p className="text-sm text-[#6E6E73]">Belum ada kuis.</p>
                ) : (
                  <ul className="space-y-1">
                    {kelas.quizzes.map((q) => (
                      <li
                        key={q.id}
                        className="flex items-center gap-3 rounded-lg px-1 py-3 border-b border-[#E5E5EA] last:border-0"
                      >
                        <span
                          className={`h-9 w-9 shrink-0 rounded-full flex items-center justify-center ${
                            allDone ? "bg-[#0071E3]/10 text-[#0071E3]" : "bg-[#F5F5F7] text-[#86868B]"
                          }`}
                          aria-hidden="true"
                        >
                          <ClipboardCheck size={17} strokeWidth={1.9} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold truncate">{q.title}</div>
                          <div className="text-[12px] text-[#6E6E73]">Maks {q.maxAttempts} percobaan</div>
                        </div>
                        {allDone ? (
                          <Link href={`/kuis/${q.id}/kerjakan`} className="btn-primary h-9 shrink-0">
                            Kerjakan
                          </Link>
                        ) : (
                          <span
                            className="btn-secondary h-9 shrink-0 opacity-50 cursor-not-allowed"
                            aria-disabled="true"
                            title="Selesaikan semua materi dulu"
                          >
                            Kerjakan
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          ) : (
            <div className="card p-8 text-center text-sm text-[#6E6E73]">
              Kelas ini belum punya materi. Kuis akan terbuka setelah materi ditambahkan guru.
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
