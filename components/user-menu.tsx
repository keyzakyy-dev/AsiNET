"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogOut, User } from "lucide-react";
import { signOut } from "next-auth/react";

interface UserMenuProps {
  name?: string | null;
  role: "GURU" | "SISWA";
}

/**
 * Chip pengguna di topbar: klik membuka menu berisi tautan Profil dan tombol
 * Keluar. Menutup saat klik di luar, Escape, atau setelah salah satu aksi.
 */
export function UserMenu({ name, role }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Menu akun"
        className="flex items-center gap-2.5 rounded-full p-1 sm:pl-1 sm:pr-3.5 hover:bg-[#F5F5F7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/40"
      >
        <span
          aria-hidden="true"
          className="h-9 w-9 rounded-full bg-[#0071E3] text-white flex items-center justify-center text-[13px] font-semibold select-none"
        >
          {name?.trim().charAt(0).toUpperCase() || "?"}
        </span>
        <span className="hidden md:block text-left leading-tight min-w-0">
          <span className="block text-[13px] font-semibold text-[#1D1D1F] max-w-[160px] truncate">
            {name}
          </span>
          <span className="block text-[11px] text-[#6E6E73]">{role === "GURU" ? "Guru" : "Siswa"}</span>
        </span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Akun"
          className="absolute right-0 top-[calc(100%+8px)] w-[212px] rounded-xl border border-[#E5E5EA] bg-white p-1.5 shadow-lg shadow-[#1D1D1F]/10"
        >
          <div className="px-3 py-2 border-b border-[#E5E5EA] mb-1">
            <div className="text-[13px] font-semibold truncate">{name}</div>
            <div className="text-[11px] text-[#6E6E73]">{role === "GURU" ? "Guru" : "Siswa"}</div>
          </div>
          <Link
            href="/profil"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 h-9 px-3 rounded-lg text-[13px] text-[#1D1D1F] hover:bg-[#F5F5F7] focus-visible:outline-none focus-visible:bg-[#F5F5F7]"
          >
            <User size={15} strokeWidth={1.9} aria-hidden="true" className="text-[#6E6E73]" />
            Profil
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              void signOut({ callbackUrl: "/login" });
            }}
            className="flex w-full items-center gap-2.5 h-9 px-3 rounded-lg text-[13px] text-[#B3261E] hover:bg-[#FDECEA] focus-visible:outline-none focus-visible:bg-[#FDECEA]"
          >
            <LogOut size={15} strokeWidth={1.9} aria-hidden="true" />
            Keluar
          </button>
        </div>
      )}
    </div>
  );
}
