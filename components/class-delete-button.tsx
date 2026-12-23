"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { AlertTriangle, Trash2 } from "lucide-react";
import { deleteClass } from "@/actions/class";

type Props = {
  classId: string;
  title: string;
  materials: number;
  quizzes: number;
  students: number;
};

/** Isi peringatan: sebut apa saja yang ikut terhapus karena cascade di skema. */
function isiKelas({ materials, quizzes, students }: Omit<Props, "classId" | "title">) {
  return [
    materials > 0 ? `${materials} materi` : null,
    quizzes > 0 ? `${quizzes} kuis` : null,
    students > 0 ? `progres ${students} siswa` : null,
  ].filter(Boolean) as string[];
}

function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn h-9 px-4 bg-[#B3261E] text-white hover:bg-[#9B2019] disabled:opacity-60"
    >
      {pending ? "Menghapus…" : "Hapus kelas"}
    </button>
  );
}

export function ClassDeleteButton(props: Props) {
  const { classId, title, materials, quizzes, students } = props;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isi = isiKelas({ materials, quizzes, students });

  return (
    <form action={deleteClass}>
      <input type="hidden" name="classId" value={classId} />

      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="h-9 w-9 shrink-0 rounded-lg border border-[#E5E5EA] text-[#B3261E] flex items-center justify-center hover:bg-[#FDECEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3261E]/30"
        aria-label={`Hapus kelas ${title}`}
        title="Hapus kelas"
      >
        <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
      </button>

      {/* Dialog native: modal bawaan browser, menutup dengan Esc, fokus terkunci di dalamnya. */}
      <dialog
        ref={dialogRef}
        aria-labelledby={`hapus-${classId}-judul`}
        aria-describedby={`hapus-${classId}-isi`}
        onClick={(e) => {
          // Klik di area backdrop (di luar kotak) menutup dialog.
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="w-[min(420px,calc(100vw-2rem))] rounded-[14px] border border-[#E5E5EA] bg-white p-0 text-[#1D1D1F] shadow-xl backdrop:bg-[#1D1D1F]/40"
      >
        <div className="p-5">
          <span className="h-10 w-10 rounded-full bg-[#FDECEA] text-[#B3261E] flex items-center justify-center">
            <AlertTriangle size={19} strokeWidth={2} aria-hidden="true" />
          </span>
          <h2 id={`hapus-${classId}-judul`} className="display text-[18px] font-bold leading-6 mt-3">
            Hapus kelas?
          </h2>
          <p id={`hapus-${classId}-isi`} className="text-[13px] leading-5 text-[#6E6E73] mt-1.5">
            <span className="font-semibold text-[#1D1D1F]">{title}</span>
            {isi.length > 0
              ? ` akan dihapus bersama ${isi.join(", ")} dan seluruh jawaban kuis di dalamnya.`
              : " belum punya isi, tetapi kelasnya akan dihapus dari daftar siswa."}{" "}
            Tindakan ini tidak bisa dibatalkan.
          </p>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E5E5EA] bg-[#F5F5F7] px-5 py-3 rounded-b-[14px]">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="btn-secondary h-9"
            autoFocus
          >
            Batal
          </button>
          <ConfirmButton />
        </div>
      </dialog>
    </form>
  );
}
