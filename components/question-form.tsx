"use client";

import { useFormState } from "react-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { SubmitButton } from "@/components/submit-button";
import { saveQuestion, type ActionState } from "@/actions/quiz";

// Mulai dari keadaan "belum ada kiriman" agar banner sukses tidak tampil saat form dimuat.
const initial: ActionState = { ok: false };

const OPTIONS = ["a", "b", "c", "d"] as const;

export function QuestionForm({ quizId }: { quizId: string }) {
  const [state, action] = useFormState(saveQuestion, initial);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="quizId" value={quizId} />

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
          <span>Soal tersimpan di urutan terakhir.</span>
        </div>
      )}

      <div>
        <label className="label text-[13px]" htmlFor="qtext">Teks soal</label>
        <textarea
          id="qtext"
          name="text"
          required
          minLength={5}
          rows={2}
          className="input h-auto py-3 text-[14px] leading-6 resize-y min-h-[76px]"
          placeholder="Contoh: Berapakah hasil dari 3x + 5 jika x = 2?"
        />
        <p className="text-[12px] text-[#86868B] mt-1.5">Minimal 5 karakter. Gunakan pilihan ganda di bawah.</p>
      </div>

      <fieldset>
        <legend className="label text-[13px] mb-2">Pilihan jawaban</legend>
        <div className="space-y-2">
          {OPTIONS.map((k, i) => (
            <div
              key={k}
              className="flex items-center gap-3 rounded-[10px] border border-[#E5E5EA] bg-white px-3 py-2 focus-within:border-[#0071E3] focus-within:ring-2 focus-within:ring-[#0071E3]/15"
            >
              <input
                type="radio"
                name="correct"
                value={i}
                defaultChecked={i === 0}
                className="h-4 w-4 shrink-0 accent-[#0071E3]"
                aria-label={`Tandai ${k.toUpperCase()} sebagai jawaban benar`}
              />
              <span className="w-4 shrink-0 text-[12px] font-bold text-[#86868B]" aria-hidden="true">
                {k.toUpperCase()}
              </span>
              <input
                name={`opt_${k}`}
                className="h-9 w-full min-w-0 bg-transparent text-[13.5px] outline-none placeholder:text-[#A1A1A6]"
                placeholder={i < 2 ? "Wajib diisi" : "Opsional"}
                required={i < 2}
                aria-label={`Pilihan ${k.toUpperCase()}`}
              />
            </div>
          ))}
        </div>
        <p className="text-[12px] text-[#86868B] mt-2">
          Klik bulatan di kiri untuk menandai jawaban benar. A dan B wajib diisi.
        </p>
      </fieldset>

      <SubmitButton className="btn-primary h-11 px-6 w-full" pendingText="Menyimpan…">
        Simpan soal
      </SubmitButton>
    </form>
  );
}
