"use client";

import { useFormState } from "react-dom";
import { useState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { SubmitButton } from "@/components/submit-button";
import { createClass, type ActionState } from "@/actions/class";

const initial: ActionState = { ok: true };
const DESC_MAX = 300;

export function KelasForm() {
  const [state, action] = useFormState(createClass, initial);
  const [desc, setDesc] = useState("");

  return (
    <form action={action} className="space-y-5">
      {!state.ok && state.message && (
        <div
          role="alert"
          className="flex items-start gap-2.5 text-[13px] text-[#B3261E] bg-[#FDECEA] rounded-[10px] px-3.5 py-3"
        >
          <AlertCircle size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      <div>
        <label className="label text-[13px]" htmlFor="title">Nama kelas</label>
        <input
          id="title"
          name="title"
          required
          minLength={3}
          maxLength={150}
          autoFocus
          className="input h-12 text-[15px]"
          placeholder="Contoh: Aljabar Linear"
          aria-describedby="title-hint"
        />
        <p id="title-hint" className="text-[12px] text-[#86868B] mt-1.5">
          Muncul di daftar kelas siswa. Bisa diubah nanti.
        </p>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <label className="label text-[13px]" htmlFor="description">Deskripsi</label>
          <span className="text-[11.5px] tabular-nums text-[#86868B]">
            {desc.length}/{DESC_MAX}
          </span>
        </div>
        <textarea
          id="description"
          name="description"
          required
          minLength={5}
          maxLength={DESC_MAX}
          rows={4}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="input h-auto py-3 text-[14.5px] leading-6 resize-none"
          placeholder="Apa yang akan dipelajari siswa di kelas ini?"
          aria-describedby="desc-hint"
        />
        <p id="desc-hint" className="text-[12px] text-[#86868B] mt-1.5">
          Jelaskan singkat isi dan target kelas agar siswa tahu apa yang mereka ikuti.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <div className="flex w-full gap-3 sm:w-auto">
          <SubmitButton className="btn-primary h-11 flex-1 whitespace-nowrap px-5 sm:flex-none sm:px-6" pendingText="Menyimpan…">
            Simpan kelas
          </SubmitButton>
          <Link href="/dashboard" className="btn-secondary h-11 flex-1 whitespace-nowrap px-5 sm:flex-none sm:px-6">
            Batal
          </Link>
        </div>
        <span className="text-[12px] text-[#86868B]">
          Setelah disimpan, kamu langsung diarahkan menambah materi.
        </span>
      </div>
    </form>
  );
}
