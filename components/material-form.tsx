"use client";

import { useFormState } from "react-dom";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Link2 } from "lucide-react";
import { SubmitButton } from "@/components/submit-button";
import { saveMaterial, type ActionState } from "@/actions/material";

// Mulai dari keadaan "belum ada kiriman" agar banner sukses tidak tampil saat form dimuat.
const initial: ActionState = { ok: false };

export function MaterialForm({ classId }: { classId: string }) {
  const [state, action] = useFormState(saveMaterial, initial);
  const [content, setContent] = useState("");

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="classId" value={classId} />

      {!state.ok && state.message && (
        <div
          role="alert"
          className="flex items-start gap-2.5 text-[13px] text-[#B3261E] bg-[#FDECEA] rounded-[10px] px-3.5 py-3"
        >
          <AlertCircle size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}
      {state.ok && (
        <div
          role="status"
          className="flex items-start gap-2.5 text-[13px] text-[#1B7A3D] bg-[#E6F4EA] rounded-[10px] px-3.5 py-3"
        >
          <CheckCircle2 size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>Materi tersimpan di urutan paling akhir.</span>
        </div>
      )}

      <div>
        <label className="label text-[13px]" htmlFor="title">Judul materi</label>
        <input
          id="title"
          name="title"
          required
          minLength={3}
          maxLength={150}
          className="input"
          placeholder="Contoh: Sistem Persamaan Linier"
        />
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <label className="label text-[13px]" htmlFor="content">Isi materi</label>
          {content.length > 0 && (
            <span className="text-[11.5px] tabular-nums text-[#86868B]">{content.length} karakter</span>
          )}
        </div>
        <textarea
          id="content"
          name="content"
          required
          minLength={10}
          rows={6}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="input h-auto py-3 text-[14px] leading-6 resize-y min-h-[140px]"
          placeholder="Tulis penjelasan materi. Baris baru akan dipertahankan saat ditampilkan ke siswa."
        />
        <p className="text-[12px] text-[#86868B] mt-1.5">Minimal 10 karakter.</p>
      </div>

      <div>
        <label className="label text-[13px]" htmlFor="videoUrl">
          Tautan video <span className="font-normal text-[#86868B]">(opsional)</span>
        </label>
        <div className="relative">
          <Link2
            size={16}
            strokeWidth={1.9}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#86868B]"
          />
          <input
            id="videoUrl"
            name="videoUrl"
            type="url"
            className="input pl-9"
            placeholder="https://youtu.be/…"
          />
        </div>
      </div>

      <SubmitButton className="btn-primary h-11 px-6 w-full" pendingText="Menyimpan…">
        Simpan materi
      </SubmitButton>
    </form>
  );
}
