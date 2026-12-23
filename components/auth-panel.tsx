import type { LucideIcon } from "lucide-react";

/** Merek di panel kiri/atas halaman auth (login & daftar). */
export function AuthBrand({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={`h-9 w-9 rounded-[10px] auth-display text-[19px] font-extrabold leading-none flex items-center justify-center ${
          dark ? "bg-[#0071E3] text-white" : "bg-white text-[#0059B8]"
        }`}
      >
        A
      </span>
      <span className="min-w-0">
        <span
          className={`block auth-display text-[20px] font-bold leading-6 ${dark ? "text-[#1D1D1F]" : "text-white"}`}
        >
          AsiNET
        </span>
        <span
          className={`block text-[11px] font-medium leading-4 ${dark ? "text-[#86868B]" : "text-white/65"}`}
        >
          Ruang belajar
        </span>
      </span>
    </div>
  );
}

export type AuthStep = { icon: LucideIcon; title: string; body: string };

/** Daftar langkah bernomor di panel kobalt; dipakai bersama oleh /login dan /daftar. */
export function AuthSteps({ steps }: { steps: AuthStep[] }) {
  return (
    <ol className="mt-10 space-y-6">
      {steps.map((s, i) => {
        const Icon = s.icon;
        const last = i === steps.length - 1;
        return (
          <li key={s.title} className="relative flex gap-4">
            {!last && (
              <span
                aria-hidden="true"
                className="absolute left-[17px] top-9 bottom-[-24px] w-px bg-white/20"
              />
            )}
            <span className="relative h-9 w-9 shrink-0 rounded-full border border-white/25 bg-white/10 flex items-center justify-center">
              <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div>
              <div className="text-[15px] font-semibold leading-6">{s.title}</div>
              <p className="text-[13.5px] leading-6 text-white/70 mt-0.5 max-w-[400px]">{s.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
