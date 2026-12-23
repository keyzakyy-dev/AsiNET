import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { MobileNav, Sidebar } from "@/components/sidebar";
import { UserMenu } from "@/components/user-menu";

export type NavKey =
  | "dasbor"
  | "kelas"
  | "kelas-saya"
  | "nilai"
  | "materi"
  | "kuis"
  | "progres"
  | "profil";

export type NavItem = {
  label: string;
  href: string;
  key: NavKey;
  disabled?: boolean;
};

interface ShellProps {
  active: NavKey;
  title: string;
  crumbs: string[];
  children: React.ReactNode;
}

/**
 * Rute untuk tiap label breadcrumb yang memang punya halaman tujuan. Label
 * lain (mis. judul kelas) dikembalikan null dan tetap tampil sebagai teks.
 */
function crumbHref(label: string, isGuru: boolean): string | null {
  const key = label.trim().toLowerCase();
  if (key === "dasbor") return "/dashboard";
  if (key === "kelas saya") return "/kelas";
  if (key === "kelas") return "/kelas";
  if (key === "nilai" || key === "nilai & riwayat") return isGuru ? null : "/nilai";
  if (key === "profil") return "/profil";
  return null;
}

export async function Shell({ active, title, crumbs, children }: ShellProps) {
  const session = await auth();
  const user = session!.user;
  const isGuru = user.role === "GURU";

  let nav: NavItem[];
  if (isGuru) {
    // Menu terikat kelas butuh satu kelas sebagai titik masuk; kelasnya bisa
    // diganti kapan saja lewat pemilih kelas di halaman materi/kuis/progres.
    const first = await prisma.class.findFirst({
      where: { teacherId: user.id },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });
    const c = first?.id ?? "";
    const noClass = !c;
    nav = [
      { label: "Dasbor", href: "/dashboard", key: "dasbor" },
      { label: "Kelas", href: "/kelas", key: "kelas" },
      { label: "Materi", href: c ? `/kelas/${c}/materi` : "/kelas", key: "materi", disabled: noClass },
      { label: "Kuis", href: c ? `/kelas/${c}/kuis/baru` : "/kelas", key: "kuis", disabled: noClass },
      { label: "Progres Siswa", href: c ? `/kelas/${c}/progres` : "/kelas", key: "progres", disabled: noClass },
      { label: "Profil", href: "/profil", key: "profil" },
    ];
  } else {
    nav = [
      { label: "Dasbor", href: "/dashboard", key: "dasbor" },
      { label: "Kelas Saya", href: "/kelas", key: "kelas-saya" },
      { label: "Nilai", href: "/nilai", key: "nilai" },
      { label: "Profil", href: "/profil", key: "profil" },
    ];
  }

  // Breadcrumb inline: buang segmen terakhir bila isinya sama dengan judul,
  // supaya topbar tidak menampilkan judul dua kali.
  const trail =
    crumbs.length > 0 && crumbs[crumbs.length - 1].trim().toLowerCase() === title.trim().toLowerCase()
      ? crumbs.slice(0, -1)
      : crumbs;

  // Segmen breadcrumb yang punya halaman tujuan dibuat bisa diklik; sisanya
  // (mis. judul kelas di tengah trail) tetap teks. Judul halaman adalah ujung trail.
  const parents = trail.map((label) => ({ label, href: crumbHref(label, isGuru) }));

  return (
    <div className="min-h-screen flex">
      <Sidebar items={nav} active={active} role={user.role} />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar 64px: judul di kiri, trail di tengah, chip pengguna di kanan */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#E5E5EA] flex items-center gap-3 px-4 sm:px-6 shrink-0">
          <MobileNav items={nav} active={active} role={user.role} />
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 min-w-0 flex-1">
            {parents.map((c, i) => (
              <span key={`${c.label}-${i}`} className="hidden md:flex items-center gap-1.5 min-w-0">
                {c.href ? (
                  <Link
                    href={c.href}
                    className="text-[12.5px] text-[#86868B] truncate max-w-[150px] rounded px-1 -mx-1 py-0.5 hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/40"
                  >
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-[12.5px] text-[#86868B] truncate max-w-[150px]">{c.label}</span>
                )}
                <ChevronRight
                  size={13}
                  strokeWidth={1.8}
                  className="shrink-0 text-[#B0B0B6]"
                  aria-hidden="true"
                />
              </span>
            ))}
            <h1
              aria-current="page"
              className="text-[12.5px] text-[#86868B] truncate"
            >
              {title}
            </h1>
          </nav>

          <UserMenu name={user.name} role={user.role} />
        </header>

        {/* Konten: margin 32, bg Surface-2 */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
