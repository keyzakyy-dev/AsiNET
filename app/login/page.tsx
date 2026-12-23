import { redirect } from "next/navigation";
import { BookOpen, ClipboardCheck, TrendingUp } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { AuthBrand, AuthSteps } from "@/components/auth-panel";
import { auth } from "@/auth";

// Tiga langkah yang memang terjadi berurutan di AsiNET — dipakai sebagai
// penjelasan singkat alur produk di panel kiri, bukan sebagai ornamen.
const STEPS = [
  {
    icon: BookOpen,
    title: "Pelajari materi",
    body: "Guru menyusun materi berurutan. Siswa mengikutinya satu per satu lalu menandai yang sudah selesai.",
  },
  {
    icon: ClipboardCheck,
    title: "Kerjakan kuis",
    body: "Kuis terbuka setelah semua materi kelas tuntas, dengan batas percobaan di tiap kuis.",
  },
  {
    icon: TrendingUp,
    title: "Pantau progres",
    body: "Skor, riwayat pengerjaan, dan progres siswa tercatat otomatis tanpa dicatat manual.",
  },
];

export default async function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  // Middleware menyimpan tujuan awal di ?next= — teruskan ke form agar dipakai setelah login.
  const next = typeof searchParams.next === "string" ? searchParams.next : undefined;

  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      {/* Panel kiri: kobalt — panggung merek dan alur belajar */}
      <section className="cobalt-stage hidden lg:flex flex-col justify-between p-10 xl:p-14 text-white">
        <div className="relative z-10">
          <AuthBrand />
        </div>

        <div className="relative z-10 max-w-[520px]">
          <h2 className="auth-display text-[44px] xl:text-[56px] font-extrabold leading-[1.02] text-white">
            Belajar runtut, dari materi sampai nilai.
          </h2>
          <p className="mt-5 text-[16px] leading-7 text-white/75 max-w-[440px]">
            Satu ruang untuk guru menyusun kelas dan siswa mengikutinya langkah demi
            langkah sampai kuis terakhir.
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
              Masuk
            </h1>
            <p className="text-[14px] leading-6 text-[#6E6E73] mt-2 mb-7">
              Gunakan email dan password akun AsiNET kamu untuk melanjutkan.
            </p>
            <LoginForm next={next} />
          </div>
        </div>
      </main>
    </div>
  );
}
