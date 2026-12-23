"use client";

import { useTransition } from "react";
import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export function SignOutButton() {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => void signOut({ callbackUrl: "/login" }))}
      className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-[#E5E5EA] bg-white text-[13px] font-semibold text-[#B3261E] hover:bg-[#FDECEA] transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3261E]/30"
    >
      <LogOut size={15} strokeWidth={1.9} aria-hidden="true" />
      {pending ? "Keluar…" : "Keluar dari akun"}
    </button>
  );
}
