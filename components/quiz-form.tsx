"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/submit-button";
import { submitQuiz, type ActionState } from "@/actions/quiz";

const initial: ActionState = { ok: true };

export function QuizForm({
  quizId,
  questions,
}: {
  quizId: string;
  questions: { id: string; text: string; options: { id: string; text: string }[] }[];
}) {
  const [state, action] = useFormState(submitQuiz, initial);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const answered = Object.keys(picked).length;
  const remaining = questions.length - answered;

  return (
    <form action={action} className="card max-w-[820px] p-6">
      <input type="hidden" name="quizId" value={quizId} />
      {!state.ok && (
        <div className="text-[13px] text-[#B3261E] bg-[#FDECEA] rounded-lg px-3 py-2 mb-4">{state.message}</div>
      )}

      <div className="space-y-6">
        {questions.map((q, i) => (
          <fieldset key={q.id}>
            <div className="text-[12px] font-bold text-[#0071E3] mb-1">Soal {i + 1} dari {questions.length}</div>
            <div className="font-semibold mb-3">{q.text}</div>
            <div className="space-y-2">
              {q.options.map((o, oi) => {
                const active = picked[q.id] === o.id;
                return (
                  <label
                    key={o.id}
                    className={`flex items-center gap-3 h-11 px-3 rounded-lg border text-sm cursor-pointer ${
                      active ? "border-[#0071E3] bg-[#0071E3]/5" : "border-[#E5E5EA]"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q_${q.id}`}
                      value={o.id}
                      checked={active}
                      onChange={() => setPicked((p) => ({ ...p, [q.id]: o.id }))}
                      className="accent-[#0071E3]"
                    />
                    <span className="text-[#6E6E73] w-4">{String.fromCharCode(65 + oi)}.</span>
                    {o.text}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-[#E5E5EA] flex items-center justify-between">
        <span className="text-[12px] text-[#6E6E73]">
          {remaining > 0 ? `${remaining} soal belum dijawab` : "Semua soal terjawab"}
        </span>
        <SubmitButton className="btn-primary px-6" pendingText="Mengirim…">Kirim Jawaban</SubmitButton>
      </div>
    </form>
  );
}
