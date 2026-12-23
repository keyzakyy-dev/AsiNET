import { Shell } from "@/components/shell";
import { requireUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { BookOpen, CalendarDays, ClipboardCheck, GraduationCap, Mail, ShieldCheck, Target } from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";

export default async function ProfilPage() {
  const user = await requireUser();
  const isGuru = user.role === "GURU";

  const [record, classCount, attemptRows] = await Promise.all([
    prisma.user.findUnique({ where: { id: user.id }, select: { createdAt: true } }),
    isGuru
      ? prisma.class.count({ where: { teacherId: user.id } })
      : prisma.enrollment.count({ where: { studentId: user.id } }),
    isGuru
      ? Promise.resolve([] as { quizId: string; score: number }[])
      : prisma.attempt.findMany({ where: { studentId: user.id }, select: { quizId: true, score: true } }),
  ]);

  // "Kuis selesai" = kuis unik yang dikerjakan, bukan jumlah percobaan.
  const quizDone = new Set(attemptRows.map((a) => a.quizId)).size;
  const avgScore = attemptRows.length
    ? Math.round(attemptRows.reduce((s, a) => s + a.score, 0) / attemptRows.length)
    : null;

  const joined = record?.createdAt.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const stats = isGuru
    ? [
        { icon: GraduationCap, value: classCount, label: "Kelas diampu" },
        { icon: BookOpen, value: "—", label: "Materi" },
        { icon: ClipboardCheck, value: "—", label: "Kuis" },
      ]
    : [
        { icon: GraduationCap, value: classCount, label: "Kelas diikuti" },
        { icon: ClipboardCheck, value: quizDone, label: "Kuis dikerjakan" },
        { icon: Target, value: avgScore ?? "—", label: "Rata-rata nilai" },
      ];

  return (
    <Shell active="profil" title="Profil" crumbs={["Dasbor", "Profil"]}>
      <div className="max-w-[1000px]">
        {/* Identitas */}
        <section className="card p-6 sm:p-7 mb-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <span
              aria-hidden="true"
              className="h-20 w-20 shrink-0 rounded-full bg-[#0071E3] text-white flex items-center justify-center display text-[32px] font-extrabold select-none"
            >
              {user.name?.trim().charAt(0).toUpperCase() || "?"}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="display text-[26px] sm:text-[30px] font-extrabold leading-tight text-[#1D1D1F] truncate">
                {user.name}
              </h2>
              <p className="text-[13.5px] text-[#6E6E73] mt-1 truncate">{user.email}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className={isGuru ? "pill-ok" : "pill-pr"}>{isGuru ? "Guru" : "Siswa"}</span>
                {joined && (
                  <span className="inline-flex items-center gap-1 text-[12px] text-[#86868B]">
                    <CalendarDays size={13} strokeWidth={1.9} aria-hidden="true" />
                    Bergabung {joined}
                  </span>
                )}
              </div>
            </div>
            <div className="sm:self-start">
              <SignOutButton />
            </div>
          </div>

          <dl className="mt-6 pt-5 border-t border-[#E5E5EA] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E5EA]">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="py-3 sm:py-0 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                  <dt className="flex items-center gap-1.5 text-[12.5px] text-[#6E6E73]">
                    <Icon size={14} strokeWidth={1.9} aria-hidden="true" className="text-[#0071E3]" />
                    {s.label}
                  </dt>
                  <dd className="display text-[30px] font-extrabold leading-none mt-1.5">{s.value}</dd>
                </div>
              );
            })}
          </dl>
        </section>

        {/* Akun */}
        <section className="card p-6 sm:p-7">
          <h3 className="h3">Akun</h3>
          <p className="text-[13px] text-[#6E6E73] mt-1 mb-4">Data yang dipakai untuk masuk ke AsiNET.</p>

          <dl className="divide-y divide-[#E5E5EA]">
            <div className="flex items-center gap-4 py-3.5">
              <dt className="flex items-center gap-2.5 w-[150px] shrink-0 text-[13px] text-[#6E6E73]">
                <Mail size={15} strokeWidth={1.9} aria-hidden="true" />
                Email
              </dt>
              <dd className="text-[13.5px] font-medium break-all">{user.email}</dd>
            </div>
            <div className="flex items-center gap-4 py-3.5">
              <dt className="flex items-center gap-2.5 w-[150px] shrink-0 text-[13px] text-[#6E6E73]">
                <ShieldCheck size={15} strokeWidth={1.9} aria-hidden="true" />
                Peran
              </dt>
              <dd className="text-[13.5px] font-medium">{isGuru ? "Guru" : "Siswa"}</dd>
            </div>
            <div className="flex items-center gap-4 py-3.5">
              <dt className="flex items-center gap-2.5 w-[150px] shrink-0 text-[13px] text-[#6E6E73]">
                <CalendarDays size={15} strokeWidth={1.9} aria-hidden="true" />
                Bergabung
              </dt>
              <dd className="text-[13.5px] font-medium">{joined ?? "—"}</dd>
            </div>
          </dl>

          <p className="text-[12px] text-[#86868B] mt-3">
            Email dan kata sandi hanya bisa diubah oleh pengelola sistem. Hubungi guru atau admin
            bila perlu diperbarui.
          </p>
        </section>
      </div>
    </Shell>
  );
}
