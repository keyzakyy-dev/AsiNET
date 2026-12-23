"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ChevronDown, School } from "lucide-react";

type Kelas = { id: string; title: string };

type Props = {
  classes: Kelas[];
  currentId: string;
  /** Bagian yang sedang dikelola; menentukan halaman tujuan saat kelas diganti. */
  section: "materi" | "kuis";
};

function hrefFor(section: Props["section"], id: string) {
  return section === "materi" ? `/kelas/${id}/materi` : `/kelas/${id}/kuis/baru`;
}

/**
 * Pemilih kelas di header halaman Materi/Kuis. Halaman tetap terikat ke satu
 * kelas seperti semula; dropdown ini hanya memindahkan guru ke kelas lain.
 */
export function ClassPicker({ classes, currentId, section }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (classes.length < 2) {
    // Dengan satu kelas, dropdown tidak memberi pilihan apa pun.
    return (
      <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#86868B] min-w-0">
        <School size={13} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
        <span className="truncate">{classes[0]?.title ?? "Belum ada kelas"}</span>
      </span>
    );
  }

  return (
    <div className="relative inline-flex items-center max-w-[320px]">
      <School
        size={14}
        strokeWidth={1.9}
        aria-hidden="true"
        className="pointer-events-none absolute left-2.5 text-[#0071E3]"
      />
      <label htmlFor="kelas-picker" className="sr-only">
        Kelas yang dikelola
      </label>
      <select
        id="kelas-picker"
        value={currentId}
        disabled={pending}
        onChange={(e) => {
          const next = hrefFor(section, e.target.value);
          startTransition(() => router.push(next));
        }}
        className="appearance-none w-full h-9 pl-8 pr-8 rounded-lg bg-white border border-[#E5E5EA] text-[13px] font-semibold text-[#1D1D1F] truncate cursor-pointer hover:bg-[#F5F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/40 focus-visible:border-[#0071E3] disabled:opacity-60"
      >
        {classes.map((c) => (
          <option key={c.id} value={c.id}>
            {c.title}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        strokeWidth={2}
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 text-[#86868B]"
      />
    </div>
  );
}
