"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem, NavKey } from "@/components/shell";
import {
  LayoutDashboard,
  School,
  GraduationCap,
  BookOpen,
  ClipboardList,
  TrendingUp,
  Award,
  User,
  Lock,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<NavKey, LucideIcon> = {
  dasbor: LayoutDashboard,
  kelas: School,
  "kelas-saya": GraduationCap,
  materi: BookOpen,
  kuis: ClipboardList,
  progres: TrendingUp,
  nilai: Award,
  profil: User,
};

/** Kelompok menu per peran. Item yang tidak tercantum akan masuk "Lainnya". */
const GROUPS: Record<"GURU" | "SISWA", { title: string; keys: NavKey[] }[]> = {
  GURU: [
    { title: "Menu", keys: ["dasbor", "kelas"] },
    { title: "Kelola Kelas", keys: ["materi", "kuis", "progres"] },
    { title: "Akun", keys: ["profil"] },
  ],
  SISWA: [
    { title: "Menu", keys: ["dasbor"] },
    { title: "Belajar", keys: ["kelas-saya", "nilai"] },
    { title: "Akun", keys: ["profil"] },
  ],
};

/**
 * Penanda menu aktif dihitung dari bentuk path, bukan dari kesamaan href.
 * Ini mencegah beberapa item ikut menyala saat href fallback-nya sama.
 */
function matchesPath(key: NavKey, pathname: string): boolean {
  const seg = pathname.split("/").filter(Boolean);
  switch (key) {
    case "dasbor":
      return pathname === "/dashboard";
    case "kelas":
      // Guru: halaman daftar kelas dan form buat kelas sama-sama di bawah menu "Kelas".
      return pathname === "/kelas" || pathname === "/kelas/baru";
    case "kelas-saya":
      return seg[0] === "kelas" && (seg.length === 1 || (seg.length === 2 && seg[1] !== "baru"));
    case "materi":
      return seg[0] === "kelas" && seg[2] === "materi";
    case "kuis":
      return seg[0] === "kelas" && seg[2] === "kuis";
    case "progres":
      return seg[0] === "kelas" && seg[2] === "progres";
    case "nilai":
      return pathname === "/nilai" || seg[0] === "kuis";
    case "profil":
      return pathname === "/profil";
  }
}

interface NavProps {
  items: NavItem[];
  active: NavKey;
  role: "GURU" | "SISWA";
}

function Brand() {
  return (
    <div className="h-16 flex items-center gap-3 px-5 shrink-0">
      <span
        aria-hidden="true"
        className="h-9 w-9 shrink-0 rounded-[11px] bg-gradient-to-br from-[#0086FF] to-[#0059B8] text-white flex items-center justify-center display text-[17px] font-extrabold leading-none shadow-[0_2px_6px_rgba(0,113,227,0.28)]"
      >
        A
      </span>
      <span className="min-w-0">
        <span className="block display text-[17px] font-extrabold tracking-[-0.02em] leading-5 text-[#1D1D1F]">
          AsiNET
        </span>
        <span className="block text-[10.5px] font-medium leading-4 text-[#86868B]">
          Ruang Belajar
        </span>
      </span>
    </div>
  );
}

/** Isi navigasi; dipakai sidebar desktop dan drawer mobile. */
function NavBody({ items, active, role, onNavigate }: NavProps & { onNavigate?: () => void }) {
  const pathname = usePathname();

  const byKey = new Map(items.map((it) => [it.key, it]));
  const matched = items.find((it) => !it.disabled && matchesPath(it.key, pathname));
  // `active` dari halaman hanya dipakai bila path tidak cocok dengan menu mana pun.
  const fallback = byKey.get(active);
  const activeKey: NavKey | undefined =
    matched?.key ?? (fallback && !fallback.disabled ? fallback.key : undefined);

  const groups = GROUPS[role]
    .map((g) => ({
      title: g.title,
      items: g.keys.map((k) => byKey.get(k)).filter((it): it is NavItem => Boolean(it)),
    }))
    .filter((g) => g.items.length > 0);

  const grouped = new Set(groups.flatMap((g) => g.items.map((it) => it.key)));
  const rest = items.filter((it) => !grouped.has(it.key));
  if (rest.length > 0) groups.push({ title: "Lainnya", items: rest });

  return (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {groups.map((group) => (
        <div key={group.title}>
          <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#86868B]">
            {group.title}
          </div>
          <ul className="space-y-0.5">
            {group.items.map((it) => {
              const Icon = ICONS[it.key];
              const isActive = activeKey === it.key;

              if (it.disabled) {
                return (
                  <li key={it.key}>
                    <span
                      aria-disabled="true"
                      title="Buat kelas dulu untuk membuka menu ini"
                      className="relative flex items-center gap-2.5 h-9 pl-3 pr-2.5 rounded-lg text-[13.5px] font-medium text-[#B0B0B6] cursor-not-allowed select-none"
                    >
                      <Icon size={17} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
                      <span className="truncate">{it.label}</span>
                      <Lock size={12} strokeWidth={2} className="ml-auto shrink-0" aria-hidden="true" />
                    </span>
                  </li>
                );
              }

              return (
                <li key={it.key}>
                  <Link
                    href={it.href}
                    onClick={onNavigate}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative flex items-center gap-2.5 h-9 pl-3 pr-2.5 rounded-lg text-[13.5px] transition-colors ${
                      isActive
                        ? "bg-[#0071E3]/[0.08] text-[#0071E3] font-semibold"
                        : "text-[#6E6E73] font-medium hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-full bg-[#0071E3]"
                      />
                    )}
                    <Icon
                      size={17}
                      strokeWidth={isActive ? 2.1 : 1.9}
                      className="shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{it.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Sidebar(props: NavProps) {
  return (
    <aside className="hidden lg:flex w-[260px] shrink-0 bg-white border-r border-[#E5E5EA] flex-col">
      <Brand />
      <NavBody {...props} />
    </aside>
  );
}

/** Di bawah lg sidebar disembunyikan; tombol ini membuka drawer berisi menu yang sama. */
export function MobileNav(props: NavProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label="Buka menu"
        className="lg:hidden -ml-1 h-9 w-9 shrink-0 rounded-lg text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/40"
      >
        <Menu size={20} strokeWidth={1.9} aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Menu navigasi"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="lg:hidden m-0 h-full max-h-none w-[min(280px,82vw)] max-w-none p-0 bg-white border-0 shadow-xl backdrop:bg-[#1D1D1F]/40"
      >
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between pr-2">
            <Brand />
            <button
              type="button"
              onClick={close}
              aria-label="Tutup menu"
              className="h-9 w-9 shrink-0 rounded-lg text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/40"
            >
              <X size={18} strokeWidth={1.9} aria-hidden="true" />
            </button>
          </div>
          <NavBody {...props} onNavigate={close} />
        </div>
      </dialog>
    </>
  );
}
