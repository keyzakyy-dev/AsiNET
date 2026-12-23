import { redirect } from "next/navigation";
import { BookOpen, ClipboardCheck, TrendingUp } from "lucide-react";
import { DaftarForm } from "@/components/daftar-form";
import { AuthBrand, AuthSteps } from "@/components/auth-panel";
import { auth } from "@/auth";

const STEPS = [
  {
    icon: BookOpen,
    title: "Ikuti materi berurutan",
    body: "Materi disusun guru satu per satu. Tandai selesai untuk membuka kuis kelas.",
  },
  {
    icon: ClipboardCheck,
    title: "Kerjakan kuis",
    body: "Pilih jawaban, kirim, lalu lihat pembahasan dan skor langsung setelahnya.",
  },
  {
    icon: TrendingUp,
    title: "Riwayat nilai tercatat",
    body: "Semua percobaan dan sisa jatahnya tersimpan otomatis di halaman Nilai.",
  },
];

export default async function DaftarPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      {/* Panel kiri: kobalt — panggung merek dan alur belajar, sama seperti /login */}
      <section className="cobalt-stage hidden lg:flex flex-col justify-between p-10 xl:p-14 text-white">
        <div className="relative z-10">
          <AuthBrand />
        </div>

        <div className="relative z-10 max-w-[520px]">
          <h2 className="auth-display text-[44px] xl:text-[56px] font-extrabold leading-[1.02] text-white">
            Mulai belajarmu dalam satu ruang.
          </h2>
          <p className="mt-5 text-[16px] leading-7 text-white/75 max-w-[440px]">
            Buat akun siswa untuk mengikuti kelas, atau akun guru untuk menyusun materi dan
            kuisnya.
          </p>

          <AuthSteps steps={STEPS} />
        </div>

        <p className="relative z-10 text-[12px] text-white/55">
          Platform e-learning · Pemrograman Web TB
        </p>
      </section>

      {/* Panel kanan: formulir */}
      <main className="flex flex-col items-center justify-center bg-[#F5F5F7] px-5 py-10 sm:px-8">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-8">
            <AuthBrand tone="dark" />
          </div>

          <div className="auth-card p-7 sm:p-9">
            <h1 className="auth-display text-[32px] sm:text-[34px] font-bold leading-[1.08] text-[#1D1D1F]">
              Daftar
            </h1>
            <p className="text-[14px] leading-6 text-[#6E6E73] mt-2 mb-7">
              Buat akun baru untuk mulai belajar atau mengajar di AsiNET.
            </p>
            <DaftarForm />
          </div>
        </div>
      </main>
    </div>
  );
}
