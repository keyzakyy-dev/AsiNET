"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useState } from "react";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { loginAction, type LoginState } from "@/actions/login";

const initial: LoginState = { ok: true };

/** Tombol kirim dengan status pending; mencegah klik ganda saat Mencoba masuk. */
function MasukButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="auth-submit">
      {pending ? (
        <>
          <span
            aria-hidden="true"
            className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin"
          />
          Memeriksa akun…
        </>
      ) : (
        "Masuk"
      )}
    </button>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useFormState(loginAction, initial);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}

      {!state.ok && (
        <div
          role="alert"
          className="flex items-start gap-2.5 text-[13px] text-[#B3261E] bg-[#FDECEA] rounded-[10px] px-3.5 py-3"
        >
          <AlertCircle size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      <div>
        <label className="label text-[13px]" htmlFor="email">Email</label>
        <div className="relative">
          <Mail
            size={17}
            strokeWidth={1.9}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86868B]"
          />
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            aria-invalid={!state.ok ? true : undefined}
            className="auth-input"
            placeholder="nama@email.com"
          />
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between mb-1.5">
          <label className="label mb-0 text-[13px]" htmlFor="password">Password</label>
          <span className="text-[12px] text-[#86868B]">Lupa password?</span>
        </div>
        <div className="relative">
          <Lock
            size={17}
            strokeWidth={1.9}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86868B]"
          />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            aria-invalid={!state.ok ? true : undefined}
            className="auth-input pr-11"
            placeholder="Masukkan password"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            aria-pressed={showPassword}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg flex items-center justify-center text-[#6E6E73] hover:bg-[#E5E5EA]/60 hover:text-[#1D1D1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/40"
          >
            {showPassword ? <EyeOff size={17} strokeWidth={1.9} aria-hidden="true" /> : <Eye size={17} strokeWidth={1.9} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <label className="flex items-center gap-2 text-[13px] text-[#6E6E73] cursor-pointer select-none w-fit">
        <input type="checkbox" name="remember" className="h-4 w-4 accent-[#0071E3] rounded border-[#E5E5EA]" />
        Ingat saya
      </label>

      <MasukButton />

      <div className="auth-or">atau</div>

      <p className="text-center text-[13px] text-[#6E6E73]">
        Belum punya akun?{" "}
        <Link href="/daftar" className="auth-link">Daftar</Link>
      </p>
    </form>
  );
}
