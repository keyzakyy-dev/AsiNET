"use client";

import { useFormState } from "react-dom";
import { AlertCircle } from "lucide-react";
import { SubmitButton } from "@/components/submit-button";
import { createQuiz, type ActionState } from "@/actions/quiz";

// Mulai dari keadaan "belum ada kiriman" agar banner sukses tidak tampil saat form dimuat.
const initial: ActionState = { ok: false };

export function QuizCreateForm({ classId }: { classId: string }) {
  const [state, action] = useFormState(createQuiz, initial);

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

      <div>
        <label className="label text-[13px]" htmlFor="qtitle">Judul kuis</label>
        <input
          id="qtitle"
          name="title"
          required
          minLength={3}
          maxLength={150}
          className="input"
          placeholder="Contoh: Kuis Aljabar 1"
        />
        <p className="text-[12px] text-[#86868B] mt-1.5">Minimal 3 karakter.</p>
      </div>

      <div>
        <label className="label text-[13px]" htmlFor="maxAttempts">Maks percobaan</label>
        <input
          id="maxAttempts"
          name="maxAttempts"
          type="number"
          min={1}
          max={20}
          defaultValue={3}
          className="input"
          aria-describedby="maxAttempts-hint"
        />
        <p id="maxAttempts-hint" className="text-[12px] text-[#86868B] mt-1.5">
          Berapa kali satu siswa boleh mengerjakan kuis ini.
        </p>
      </div>

      <SubmitButton className="btn-primary h-11 px-6 w-full" pendingText="Menyimpan…">
        Buat kuis
      </SubmitButton>
    </form>
  );
}
