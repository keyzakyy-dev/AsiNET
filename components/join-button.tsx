"use client";

import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/submit-button";
import { joinClass, type ActionState } from "@/actions/class";

const initial: ActionState = { ok: true };

export function JoinButton({ classId }: { classId: string }) {
  const [state, action] = useFormState(joinClass, initial);
  return (
    <form action={action}>
      <input type="hidden" name="classId" value={classId} />
      <SubmitButton className="btn-secondary h-10 w-full" pendingText="Mendaftar…">
        {state.ok ? "Gabung kelas" : "Sudah terdaftar"}
      </SubmitButton>
    </form>
  );
}
