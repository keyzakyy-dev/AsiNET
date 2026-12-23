"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useState } from "react";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import { registerAction, type RegisterState } from "@/actions/register";

const initial: RegisterState = { ok: true };

/** Tombol kirim dengan status pending, sejajar dengan tombol Masuk di /login. */
function DaftarButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="auth-submit">
      {pending ? (
        <>
          <span
            aria-hidden="true"
            className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin"
          />
          Membuat akun…
        </>
      ) : (
        "Daftar"
      )}
    </button>
  );
}

export function DaftarForm() {
  const [state, formAction] = useFormState(registerAction, initial);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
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
        <label className="label text-[13px]" htmlFor="name">Nama lengkap</label>
        <div className="relative">
          <UserRound
            size={17}
            strokeWidth={1.9}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86868B]"
          />
          <input
            id="name"
            name="name"
            required
            autoComplete="name"
            aria-invalid={!state.ok ? true : undefined}
            className="auth-input"
            placeholder="Nama lengkap"
          />
        </div>
      </div>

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
        <label className="label text-[13px]" htmlFor="password">Password</label>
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
            autoComplete="new-password"
            aria-invalid={!state.ok ? true : undefined}
            className="auth-input pr-11"
            placeholder="Minimal 6 karakter"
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

      <fieldset>
        <legend className="label text-[13px] mb-1.5">Akun sebagai</legend>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: "SISWA", label: "Siswa" },
            { value: "GURU", label: "Guru" },
          ].map((r, i) => (
            <label
              key={r.value}
              className="flex items-center gap-2 h-11 px-3 rounded-[10px] border border-[#E5E5EA] bg-[#F5F5F7] text-[14px] font-medium cursor-pointer has-[:checked]:border-[#0071E3] has-[:checked]:bg-white has-[:checked]:text-[#0071E3] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#0071E3]/25"
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                defaultChecked={i === 0}
                className="h-4 w-4 accent-[#0071E3]"
              />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-start gap-2 text-[13px] text-[#6E6E73] cursor-pointer select-none">
        <input type="checkbox" name="agree" required className="mt-0.5 h-4 w-4 accent-[#0071E3]" />
        Saya setuju dengan syarat &amp; ketentuan penggunaan AsiNET.
      </label>

      <DaftarButton />

      <div className="auth-or">atau</div>

      <p className="text-center text-[13px] text-[#6E6E73]">
        Sudah punya akun?{" "}
        <Link href="/login" className="auth-link">Masuk</Link>
      </p>
    </form>
  );
}
