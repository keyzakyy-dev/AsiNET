"use client";

import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/submit-button";
import { markMaterialDone, type ActionState } from "@/actions/material";

const initial: ActionState = { ok: true };

export function MarkDoneButton({ materialId, done }: { materialId: string; done: boolean }) {
  const [state, action] = useFormState(markMaterialDone, initial);
  if (done) {
    return <span className="pill-ok h-10 px-4">Sudah selesai</span>;
  }
  return (
    <form action={action}>
      <input type="hidden" name="materialId" value={materialId} />
      <SubmitButton className="btn-primary" pendingText="Menyimpan…">Tandai Selesai</SubmitButton>
      {!state.ok && <p className="text-[12px] text-[#B3261E] mt-1">{state.message}</p>}
    </form>
  );
}
