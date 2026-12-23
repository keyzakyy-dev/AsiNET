import Link from "next/link";
import { BookOpen, ClipboardCheck, Globe2, UserRound } from "lucide-react";
import { Shell } from "@/components/shell";
import { requireRole } from "@/lib/auth-guard";
import { KelasForm } from "@/components/kelas-form";

export default async function BuatKelasPage() {
  const user = await requireRole("GURU");

  return (
    <Shell active="kelas" title="Buat Kelas" crumbs={["Dasbor", "Kelas", "Baru"]}>
      <div className="max-w-[1040px]">
        <header className="mb-6">
          <h2 className="display text-[26px] sm:text-[30px] font-extrabold leading-tight text-[#1D1D1F]">
            Buat kelas baru
          </h2>
          <p className="text-[13.5px] text-[#6E6E73] mt-1 max-w-[560px]">
            Beri nama dan jelaskan isi kelas. Setelah tersimpan, kelas langsung muncul di daftar
            siswa dan kamu bisa mengisi materi serta kuisnya.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <section className="card p-6 sm:p-7">
            <h3 className="h3 mb-5">Detail kelas</h3>
            <KelasForm />
          </section>

          <aside className="space-y-4 lg:sticky lg:top-[88px]">
            <section className="card p-5">
              <h3 className="text-[12px] font-semibold text-[#86868B] mb-3">Ringkasan</h3>
              <dl className="space-y-3.5">
                <div className="flex items-start gap-3">
                  <span className="h-8 w-8 shrink-0 rounded-lg bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
                    <UserRound size={15} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[11.5px] text-[#86868B]">Guru pemilik</dt>
                    <dd className="text-[13px] font-semibold truncate">{user.name}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="h-8 w-8 shrink-0 rounded-lg bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
                    <Globe2 size={15} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[11.5px] text-[#86868B]">Kebijakan bergabung</dt>
                    <dd className="text-[13px] font-medium">Terbuka — siswa bergabung sendiri</dd>
                  </div>
                </div>
              </dl>
            </section>

            <section className="card p-5">
              <h3 className="text-[12px] font-semibold text-[#86868B] mb-3">Langkah berikutnya</h3>
              <ol className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="h-6 w-6 shrink-0 rounded-full bg-[#F5F5F7] text-[11px] font-bold text-[#6E6E73] flex items-center justify-center">
                    1
                  </span>
                  <p className="text-[12.5px] leading-5 text-[#6E6E73] flex items-start gap-1.5">
                    <BookOpen size={13} strokeWidth={1.9} className="mt-1 shrink-0 text-[#86868B]" aria-hidden="true" />
                    Tambah materi berurutan
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="h-6 w-6 shrink-0 rounded-full bg-[#F5F5F7] text-[11px] font-bold text-[#6E6E73] flex items-center justify-center">
                    2
                  </span>
                  <p className="text-[12.5px] leading-5 text-[#6E6E73] flex items-start gap-1.5">
                    <ClipboardCheck size={13} strokeWidth={1.9} className="mt-1 shrink-0 text-[#86868B]" aria-hidden="true" />
                    Susun kuis dan kunci jawabannya
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="h-6 w-6 shrink-0 rounded-full bg-[#F5F5F7] text-[11px] font-bold text-[#6E6E73] flex items-center justify-center">
                    3
                  </span>
                  <p className="text-[12.5px] leading-5 text-[#6E6E73]">
                    Pantau progres siswa
                  </p>
                </li>
              </ol>
              <Link href="/dashboard" className="block text-[12.5px] font-semibold text-[#0071E3] mt-4">
                Kembali ke dasbor
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </Shell>
  );
}
