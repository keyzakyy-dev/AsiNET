"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, FileText, Trash2, Video } from "lucide-react";
import { moveMaterial, deleteMaterial } from "@/actions/material";

type Material = {
  id: string;
  title: string;
  videoUrl: string | null;
  orderIndex: number;
  preview?: string;
};

export function MaterialList({ classId, materials }: { classId: string; materials: Material[] }) {
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  if (materials.length === 0) {
    return (
      <div className="card p-8 text-center">
        <span className="mx-auto h-12 w-12 rounded-full bg-[#F5F5F7] text-[#86868B] flex items-center justify-center">
          <FileText size={20} strokeWidth={1.9} aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm text-[#6E6E73]">
          Kelas ini belum punya materi. Tambahkan yang pertama lewat form di samping.
        </p>
      </div>
    );
  }

  const run = (id: string, fn: () => Promise<unknown>) => {
    setBusyId(id);
    startTransition(async () => {
      try {
        await fn();
      } finally {
        setBusyId(null);
      }
    });
  };

  const onDelete = (m: Material) => {
    const ok = window.confirm(
      `Hapus materi "${m.title}"?\nProgres siswa pada materi ini ikut terhapus dan tidak bisa dikembalikan.`
    );
    if (!ok) return;
    run(m.id, () => deleteMaterial(classId, m.id));
  };

  return (
    <ol className="space-y-2.5">
      {materials.map((m, i) => {
        const busy = pending && busyId === m.id;
        const Icon = m.videoUrl ? Video : FileText;
        return (
          <li
            key={m.id}
            className={`card p-4 flex items-start gap-4 transition-opacity ${busy ? "opacity-50" : ""}`}
          >
            <span
              className="h-8 w-8 shrink-0 rounded-lg bg-[#F5F5F7] text-[#6E6E73] flex items-center justify-center text-[12px] font-bold tabular-nums"
              aria-hidden="true"
            >
              {i + 1}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-[14px] truncate">{m.title}</h3>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 text-[11px] ${
                    m.videoUrl ? "text-[#0071E3]" : "text-[#86868B]"
                  }`}
                >
                  <Icon size={12} strokeWidth={1.9} aria-hidden="true" />
                  {m.videoUrl ? "Video" : "Teks"}
                </span>
              </div>
              {m.preview && (
                <p className="text-[12px] text-[#6E6E73] mt-0.5 line-clamp-1">{m.preview}</p>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => run(m.id, () => moveMaterial(classId, m.id, "up"))}
                disabled={i === 0 || pending}
                className="h-8 w-8 rounded-lg border border-[#E5E5EA] text-[#6E6E73] disabled:opacity-30 hover:bg-[#F5F5F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/40"
                aria-label={`Naikkan ${m.title}`}
                title="Naikkan"
              >
                <ArrowUp size={14} strokeWidth={2} className="mx-auto" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => run(m.id, () => moveMaterial(classId, m.id, "down"))}
                disabled={i === materials.length - 1 || pending}
                className="h-8 w-8 rounded-lg border border-[#E5E5EA] text-[#6E6E73] disabled:opacity-30 hover:bg-[#F5F5F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/40"
                aria-label={`Turunkan ${m.title}`}
                title="Turunkan"
              >
                <ArrowDown size={14} strokeWidth={2} className="mx-auto" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(m)}
                disabled={pending}
                className="h-8 w-8 rounded-lg border border-[#E5E5EA] text-[#B3261E] disabled:opacity-30 hover:bg-[#FDECEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3261E]/30"
                aria-label={`Hapus ${m.title}`}
                title="Hapus"
              >
                <Trash2 size={14} strokeWidth={2} className="mx-auto" aria-hidden="true" />
              </button>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
