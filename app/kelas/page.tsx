import { Shell } from "@/components/shell";
import { requireUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { BookOpen, Check, ClipboardCheck, GraduationCap, Plus, Sparkles, TrendingUp, Users } from "lucide-react";
import { JoinButton } from "@/components/join-button";
import { ClassDeleteButton } from "@/components/class-delete-button";

/** Cincin progres: angka di tengah, busur mengikuti persentase. */
function ProgressRing({ pct, done, total }: { pct: number; done: number; total: number }) {
  const size = 64;
  const stroke = 6;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const complete = pct === 100;
  return (
    <div
      className="relative shrink-0"
      role="img"
      aria-label={`${done} dari ${total} materi selesai`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E5E5EA" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={complete ? "#1B7A3D" : "#0071E3"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[13px] font-bold text-[#1D1D1F] display">
        {pct}%
      </span>
    </div>
  );
}

export default async function KelasSayaPage() {
  const user = await requireUser();

  if (user.role === "GURU") {
    const kelas = await prisma.class.findMany({
      where: { teacherId: user.id },
      include: { _count: { select: { enrollments: true, materials: true, quizzes: true } } },
      orderBy: { createdAt: "desc" },
    });

    const studentCount = kelas.reduce((s, c) => s + c._count.enrollments, 0);
    const incomplete = kelas.filter((c) => c._count.materials === 0 || c._count.quizzes === 0).length;

    return (
      <Shell active="kelas" title="Kelas" crumbs={["Dasbor", "Kelas"]}>
        <header className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div className="min-w-0">
            <h2 className="display text-[26px] sm:text-[30px] font-extrabold leading-tight text-[#1D1D1F]">
              {kelas.length === 0 ? "Belum ada kelas." : `${kelas.length} kelas yang kamu ampu.`}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#6E6E73]">
              <span className="inline-flex items-center gap-1.5">
                <Users size={15} strokeWidth={1.9} className="text-[#0071E3]" aria-hidden="true" />
                {studentCount} siswa
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen size={15} strokeWidth={1.9} className="text-[#0071E3]" aria-hidden="true" />
                {kelas.reduce((s, c) => s + c._count.materials, 0)} materi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ClipboardCheck size={15} strokeWidth={1.9} className="text-[#0071E3]" aria-hidden="true" />
                {kelas.reduce((s, c) => s + c._count.quizzes, 0)} kuis
              </span>
              {incomplete > 0 && (
                <span className="inline-flex items-center gap-1.5 text-[#B26A00]">
                  {incomplete} perlu dilengkapi
                </span>
              )}
            </div>
          </div>
          <Link href="/kelas/baru" className="btn-primary h-11 px-5">
            <Plus size={16} strokeWidth={2.2} className="mr-1.5" aria-hidden="true" />
            Buat kelas
          </Link>
        </header>

        {kelas.length === 0 ? (
          <div className="card p-10 text-center">
            <span className="mx-auto h-12 w-12 rounded-full bg-[#F5F5F7] text-[#86868B] flex items-center justify-center">
              <Sparkles size={20} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <p className="mt-3 text-[14px] font-semibold text-[#1D1D1F]">Kelas pertamamu menunggu.</p>
            <p className="mx-auto mt-1 max-w-[380px] text-[12.5px] text-[#6E6E73]">
              Susun materi, kuis, dan pantau progres siswa dari satu tempat.
            </p>
            <Link href="/kelas/baru" className="btn-primary h-10 px-5 mt-4">
              Buat kelas
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {kelas.map((c) => {
              const needsWork = c._count.materials === 0 || c._count.quizzes === 0;
              return (
                <article key={c.id} className="card p-5 flex flex-col">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2">
                      <h3 className="display text-[17px] font-bold leading-6 flex-1 min-w-0">{c.title}</h3>
                      {needsWork && <span className="pill-pr shrink-0">Perlu dilengkapi</span>}
                    </div>
                    <p className="text-[12.5px] text-[#6E6E73] mt-1 line-clamp-2 min-h-[36px]">{c.description}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#6E6E73]">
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
                  <div className="mt-4 pt-4 border-t border-[#E5E5EA] flex items-center gap-2">
                    <Link href={`/kelas/${c.id}/materi`} className="btn-primary h-9 flex-1">Materi</Link>
                    <Link href={`/kelas/${c.id}/kuis/baru`} className="btn-secondary h-9 flex-1">Kuis</Link>
                    <Link
                      href={`/kelas/${c.id}/progres`}
                      className="h-9 w-9 shrink-0 rounded-lg border border-[#E5E5EA] text-[#6E6E73] flex items-center justify-center hover:bg-[#F5F5F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/40"
                      aria-label={`Progres siswa ${c.title}`}
                      title="Progres siswa"
                    >
                      <TrendingUp size={15} strokeWidth={2} aria-hidden="true" />
                    </Link>
                    <ClassDeleteButton
                      classId={c.id}
                      title={c.title}
                      materials={c._count.materials}
                      quizzes={c._count.quizzes}
                      students={c._count.enrollments}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Shell>
    );
  }

  const [enrollments, allClasses] = await Promise.all([
    prisma.enrollment.findMany({
      where: { studentId: user.id },
      include: {
        class: {
          include: {
            teacher: { select: { name: true } },
            _count: { select: { materials: true, quizzes: true } },
          },
        },
      },
      orderBy: { enrolledAt: "asc" },
    }),
    prisma.class.findMany({
      where: { enrollments: { none: { studentId: user.id } } },
      include: { teacher: { select: { name: true } }, _count: { select: { materials: true, quizzes: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const classIds = enrollments.map((e) => e.classId);
  const doneByClass = await prisma.progress.groupBy({
    by: ["materialId"],
    where: { studentId: user.id, material: { classId: { in: classIds } } },
  });
  const doneMaterials = new Set(doneByClass.map((d) => d.materialId));
  const allMaterials = await prisma.material.findMany({
    where: { classId: { in: classIds } },
    select: { id: true, classId: true },
  });

  const rows = enrollments.map((e) => {
    const total = allMaterials.filter((m) => m.classId === e.classId).length;
    const done = allMaterials.filter((m) => m.classId === e.classId && doneMaterials.has(m.id)).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    return { e, total, done, pct };
  });
  const totalMaterials = rows.reduce((s, r) => s + r.total, 0);
  const totalDone = rows.reduce((s, r) => s + r.done, 0);
  const finished = rows.filter((r) => r.pct === 100).length;

  return (
    <Shell active="kelas-saya" title="Kelas Saya" crumbs={["Dasbor", "Kelas Saya"]}>
      {/* Ringkasan: satu baris, tanpa kartu-kartu kecil berulang */}
      <section className="mb-7">
        <h2 className="display text-[26px] sm:text-[30px] font-extrabold leading-tight text-[#1D1D1F]">
          {enrollments.length === 0
            ? "Belum ada kelas yang diikuti."
            : `${enrollments.length} kelas di ruang belajarmu.`}
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#6E6E73]">
          <span className="inline-flex items-center gap-1.5">
            <GraduationCap size={15} strokeWidth={1.9} aria-hidden="true" className="text-[#0071E3]" />
            {finished} selesai
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen size={15} strokeWidth={1.9} aria-hidden="true" className="text-[#0071E3]" />
            {totalDone} / {totalMaterials} materi
          </span>
        </div>
      </section>

      {enrollments.length === 0 ? (
        <div className="card p-8 text-center mb-8">
          <span className="mx-auto h-12 w-12 rounded-full bg-[#F5F5F7] text-[#86868B] flex items-center justify-center">
            <Sparkles size={20} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm text-[#6E6E73]">
            Kamu belum ikut kelas. Pilih salah satu di bawah untuk mulai belajar.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-10">
          {rows.map(({ e, total, done, pct }) => (
            <div key={e.id} className="card p-5 flex flex-col">
              <div className="flex items-start gap-4">
                <ProgressRing pct={pct} done={done} total={total} />
                <div className="min-w-0 flex-1">
                  <h3 className="display text-[17px] font-bold leading-6 truncate">{e.class.title}</h3>
                  <p className="text-[12.5px] text-[#6E6E73] mt-0.5 truncate">Guru: {e.class.teacher.name}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className={pct === 100 ? "pill-ok" : "pill-pr"}>
                      {pct === 100 ? "Selesai" : "Berlangsung"}
                    </span>
                    <span className="text-[11.5px] text-[#86868B]">
                      {done}/{total} materi · {e.class._count.quizzes} kuis
                    </span>
                  </div>
                </div>
              </div>
              <Link
                href={`/kelas/${e.classId}`}
                className="btn-primary h-10 w-full mt-4"
                aria-label={`Masuk kelas ${e.class.title}`}
              >
                {pct === 100 ? "Buka kelas" : "Lanjutkan"}
              </Link>
            </div>
          ))}
        </div>
      )}

      {allClasses.length > 0 && (
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="h3">Kelas yang bisa kamu ikuti</h2>
            <span className="text-[12px] text-[#86868B]">{allClasses.length} kelas</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {allClasses.map((c) => (
              <div key={c.id} className="card p-5 flex flex-col">
                <h3 className="display text-[16.5px] font-bold leading-6">{c.title}</h3>
                <p className="text-[12.5px] text-[#6E6E73] mt-0.5">Guru: {c.teacher.name}</p>
                <div className="mt-2 flex items-center gap-3 text-[12px] text-[#6E6E73]">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen size={13} strokeWidth={1.9} aria-hidden="true" />
                    {c._count.materials} materi
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Check size={13} strokeWidth={1.9} aria-hidden="true" />
                    {c._count.quizzes} kuis
                  </span>
                </div>
                <div className="mt-4">
                  <JoinButton classId={c.id} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </Shell>
  );
}
