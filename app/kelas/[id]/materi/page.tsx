import { ClipboardCheck, ListOrdered } from "lucide-react";
import { Shell } from "@/components/shell";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { MaterialList } from "@/components/material-list";
import { MaterialForm } from "@/components/material-form";
import { ClassPicker } from "@/components/class-picker";

export default async function KelolaMateriPage({ params }: { params: { id: string } }) {
  const user = await requireRole("GURU");

  const [kelas, pilihanKelas] = await Promise.all([
    prisma.class.findFirst({
      where: { id: params.id, teacherId: user.id },
      include: {
        materials: { orderBy: { orderIndex: "asc" } },
        _count: { select: { quizzes: true, enrollments: true } },
      },
    }),
    prisma.class.findMany({
      where: { teacherId: user.id },
      orderBy: { createdAt: "asc" },
      select: { id: true, title: true },
    }),
  ]);
  if (!kelas) notFound();

  const materials = kelas.materials.map((m) => ({
    id: m.id,
    title: m.title,
    videoUrl: m.videoUrl,
    orderIndex: m.orderIndex,
    preview: m.content.replace(/\s+/g, " ").trim().slice(0, 120),
  }));

  return (
    <Shell active="materi" title="Kelola Materi" crumbs={["Dasbor", "Kelas", kelas.title, "Materi"]}>
      <header className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h2 className="display text-[26px] sm:text-[30px] font-extrabold leading-tight text-[#1D1D1F]">
            Materi kelas
          </h2>
          <p className="text-[13px] text-[#6E6E73] mt-1">
            {materials.length} materi · {kelas._count.enrollments} siswa · {kelas._count.quizzes} kuis
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ClassPicker classes={pilihanKelas} currentId={kelas.id} section="materi" />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-6 items-start">
        <section>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-3">
            <h3 className="h3">Urutan materi</h3>
            <span className="inline-flex items-center gap-1 text-[12px] text-[#86868B]">
              <ListOrdered size={13} strokeWidth={1.9} aria-hidden="true" />
              Siswa melihat sesuai urutan ini
            </span>
          </div>
          <MaterialList classId={kelas.id} materials={materials} />

          {materials.length > 0 && kelas._count.quizzes > 0 && (
            <p className="flex items-start gap-2 text-[12px] text-[#6E6E73] mt-4">
              <ClipboardCheck size={14} strokeWidth={1.9} className="mt-0.5 shrink-0 text-[#0071E3]" aria-hidden="true" />
              Kuis baru terbuka untuk siswa setelah semua materi di atas ditandai selesai.
            </p>
          )}
        </section>

        <aside className="card p-5 sm:p-6 lg:sticky lg:top-[88px]">
          <h3 className="h3">Tambah materi</h3>
          <p className="text-[12.5px] text-[#6E6E73] mt-1 mb-4">
            Materi baru otomatis masuk di urutan terakhir.
          </p>
          <MaterialForm classId={kelas.id} />
        </aside>
      </div>
    </Shell>
  );
}
