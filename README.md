# AsiNET — Platform E-Learning Sederhana

[![Next.js](https://img.shields.io/badge/Next.js-14.2.35-000000?logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-6.19-2D3748?logo=prisma)](https://www.prisma.io)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](#lisensi)

**AsiNET** adalah platform e-learning berbasis web untuk guru dan siswa — kelas, materi berurutan, kuis pilihan ganda dengan penilaian otomatis, dan pelacakan progres belajar. Dibangun sebagai satu aplikasi full-stack Next.js 14 (App Router) dengan Prisma + MySQL.

> Proyek mata kuliah **Pemrograman Web TB** — kelas Ade Sutedi.

![Halaman login AsiNET](docs/login.jpg)

## Daftar Isi

- [Fitur](#fitur)
- [Pratinjau](#pratinjau)
- [Teknologi](#teknologi)
- [Arsitektur & Keamanan](#arsitektur--keamanan)
- [Memulai](#memulai)
- [Skrip](#skrip)
- [Struktur Folder](#struktur-folder)
- [Aturan Bisnis](#aturan-bisnis)
- [Pengujian](#pengujian)
- [Dokumentasi Perancangan](#dokumentasi-perancangan)
- [Tim](#tim)
- [Lisensi](#lisensi)

## Fitur

- **Autentikasi 2 role** — Guru dan Siswa dalam satu akun; registrasi, login, sesi JWT 7 hari.
- **Kelas & enrollment** — Guru membuat kelas; Siswa menjelajah dan bergabung ke kelas.
- **Materi berurutan** — Guru mengelola materi (teks + URL video) dan mengatur urutannya; Siswa belajar berurutan dan menandai materi sebagai selesai.
- **Kuis pilihan ganda** — Kuis terkunci sampai semua materi selesai; batas percobaan per kuis; skor dihitung di server.
- **Hasil & riwayat** — Pembahasan jawaban per soal, rata-rata nilai, sisa percobaan.
- **Dasbor guru** — Metrik kelas/siswa/materi/kuis, aktivitas terbaru siswa, dan daftar kelas yang perlu dilengkapi.
- **Progres siswa** — Tabel per siswa: materi selesai, skor kuis, jumlah percobaan, status.

## Pratinjau

| Dasbor siswa | Kerjakan kuis | Progres siswa (guru) |
|---|---|---|
| ![Dasbor siswa](docs/dasbor-siswa.jpg) | ![Kerjakan kuis](docs/kuis.jpg) | ![Progres siswa](docs/progres-guru.jpg) |

Bukti tampilan lengkap untuk 13 layar (F1–F13) ada di [`docs/bukti/`](docs/bukti).

## Teknologi

| Lapisan | Pilihan |
|---|---|
| Framework | Next.js 14.2.35 (App Router, React Server Components, Server Actions) |
| Bahasa | TypeScript (strict) |
| UI | Tailwind CSS 3.4, lucide-react |
| Database | MySQL 8 / MariaDB via Prisma ORM 6.19 |
| Autentikasi | NextAuth.js v5 beta (Credentials provider, JWT) |
| Hash password | bcryptjs (cost 10) |
| Validasi | Zod 4 |

## Arsitektur & Keamanan

Satu aplikasi Next.js full-stack — tanpa backend terpisah. Alur: Browser → Middleware → App Router (Server Components) → Server Actions (`actions/`) → Prisma → MySQL.

Otorisasi berlapis tiga:

1. **Middleware** ([`middleware.ts`](middleware.ts)) — memeriksa sesi di setiap route; mengalihkan ke `/login?next=…` bila belum masuk, dan ke `/dashboard` bila sudah masuk mengakses halaman auth.
2. **Guard di server** ([`lib/auth-guard.ts`](lib/auth-guard.ts)) — `requireUser()` dan `requireRole("GURU" | "SISWA")` di setiap halaman dan server action.
3. **Kepemilikan di query** — mis. `findFirst({ where: { id, teacherId: user.id } })` dan `assertOwnClass()` mencegah guru mengakses kelas guru lain (IDOR).

Perlindungan integritas data:

- Kunci jawaban (`Option.isCorrect`) tidak pernah dikirim ke halaman siswa — hanya dipakai di server saat penilaian.
- Skor dihitung server-side; `attemptNo` dihitung server-side; unique `(quizId, studentId, attemptNo)` mencegah percobaan ganda.
- Unique `(studentId, classId)` dan `(studentId, materialId)` mencegah enrollment/penyelesaian ganda.
- Redirect `next` setelah login dibatasi ke path internal ([`actions/login.ts`](actions/login.ts) `safeNext`).

## Memulai

### Prasyarat

- Node.js 18+ (diuji dengan Node 26)
- MySQL 8 atau MariaDB
- npm

### Instalasi

```bash
git clone <url-repositori>
cd <nama-repo>
npm install                 # postinstall menjalankan prisma generate
```

Buat berkas `.env` di root repo (folder yang sama dengan `package.json`):

```env
DATABASE_URL="mysql://USER:PASSWORD@127.0.0.1:3306/asinet"
AUTH_SECRET="isi-dengan-string-acak-panjang"
```

Buat string acak untuk `AUTH_SECRET`, misalnya:

```bash
openssl rand -base64 32
```

Jalankan migrasi database dan isi data contoh (opsional):

```bash
npx prisma migrate deploy
node prisma/seed.mjs
```

Jalankan server pengembangan:

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

### Akun contoh (dari seed)

| Peran | Email | Password |
|---|---|---|
| Guru | `guru@asinet.test` | `rahasia123` |
| Siswa | `siswa@asinet.test` | `rahasia123` |

## Skrip

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Build produksi |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | Lint ESLint |

## Struktur Folder

```
.
├── app/                    # Route App Router (halaman & API auth)
│   ├── api/auth/[...nextauth]/  # Handler NextAuth
│   ├── daftar/             # /daftar — registrasi
│   ├── dashboard/          # /dashboard — dasbor (guru & siswa)
│   ├── kelas/              # /kelas, /kelas/baru, /kelas/[id]/{materi,kuis/baru,progres}
│   ├── kuis/[id]/          # /kuis/[id]/{kerjakan,hasil}
│   ├── login/              # /login
│   ├── nilai/              # /nilai — nilai & riwayat (siswa)
│   ├── profil/             # /profil
│   ├── globals.css         # Token desain & gaya global
│   └── layout.tsx          # Root layout (font Inter + Bricolage Grotesque)
├── actions/                # Server Actions ("use server"): class, login, material, quiz, register
├── components/             # Komponen UI (sebagian besar client component)
├── lib/                    # prisma.ts (singleton), auth-guard.ts, quiz-access.ts
├── prisma/                 # schema.prisma, seed.mjs, migrations/
├── docs/                   # Dokumentasi & bukti: tangkapan layar, laporan uji, dokumen perancangan
├── auth.ts                 # Konfigurasi NextAuth
├── middleware.ts           # Lapis 1 RBAC
└── ...
```

## Aturan Bisnis

- **Materi berurutan** — materi hanya bisa ditandai selesai bila semua materi sebelumnya selesai ([`actions/material.ts`](actions/material.ts)).
- **Kuis terkunci** — kuis baru terbuka setelah seluruh materi kelas selesai; ditegakkan di halaman dan di `submitQuiz` melalui [`lib/quiz-access.ts`](lib/quiz-access.ts).
- **Ambang lulus** — `PASSING_SCORE = 70` (satu konstanta, dipakai di hasil, nilai, dasbor, progres).
- **Skor** — `round(totalPoinBenar / totalPoin × 100)`.
- **Hapus kelas** — cascade menghapus materi, kuis, soal, progres, dan percobaan siswa.

## Pengujian

Laporan pengujian black-box (60/60 skenario lulus) ada di [`docs/pengujian/PENGUJIAN.md`](docs/pengujian/PENGUJIAN.md). Ringkasan mencakup autentikasi & otorisasi, fitur siswa (F3–F8), fitur guru (F9–F12), integritas data & anti-cheat, serta log build produksi di [`docs/pengujian/build-log.txt`](docs/pengujian/build-log.txt).

## Dokumentasi Perancangan

- Arsitektur — [`docs/perancangan/arsitektur-AsiNET.pdf`](docs/perancangan/arsitektur-AsiNET.pdf)
- Database & ERD — [`docs/perancangan/database-AsiNET.pdf`](docs/perancangan/database-AsiNET.pdf)
- UML (use case, activity, sequence) — [`docs/perancangan/uml-AsiNET.pdf`](docs/perancangan/uml-AsiNET.pdf)
- UI/UX & wireframe — [`docs/perancangan/uiux-AsiNET.pdf`](docs/perancangan/uiux-AsiNET.pdf)

## Tim

| Nama | NIM |
|---|---|
| Sayyid Dzaky Farhan | 2406007 |
| Ruby Nabiel Muzaffar Hidayat | 2406012 |
| Maulana Muhamad Zaki | 2406028 |

Dosen: **Ade Sutedi** — mata kuliah Pemrograman Web TB.

## Lisensi

Proyek ini dibuat untuk keperluan akademik.
