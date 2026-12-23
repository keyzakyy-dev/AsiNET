# Laporan Pengujian — AsiNET (Tahap 3)

**Tanggal pengujian:** 22 Desember 2026
**Metode:** Black-box testing lewat browser (manual) + pemeriksaan API/sesi + `npm run build`
**Lingkungan:** Next.js 14.2.35 · React 18 · Prisma 6.19.3 · MariaDB 13.1.2 · Node 26.15.0 · Linux

---

## 1. Ringkasan

| Kategori | Skenario | Terverifikasi | Belum diverifikasi |
|---|---|---|---|
| Autentikasi & Otorisasi (F1, F2, F13) | 12 | 12 | 0 |
| Fungsional Siswa (F3–F8) | 24 | 24 | 0 |
| Fungsional Guru (F9–F12) | 19 | 19 | 0 |
| Integritas Data & Anti-Cheat | 5 | 5 | 0 |
| **Total** | **60** | **60** | **0** |

> Seluruh skenario terverifikasi lewat browser atau query langsung ke database pada 22 Desember 2026.

**Bug yang ditemukan & diperbaiki selama pengujian:** 2 (lihat §6).

Pengujian 10.6 memakai akun guru kedua (`guru2@asinet.test`); kepemilikan kelas ditegakkan oleh `findFirst({ where: { id, teacherId } })` di halaman dan `assertOwnClass()` di `actions/quiz.ts` / `actions/material.ts`.

Build produksi: `npm run build` **lolos**, 15 route ter-render (13 halaman + handler auth + root redirect), middleware aktif.

---

## 2. Akun Uji

| Peran | Email | Password | Nama |
|---|---|---|---|
| Guru | `guru@asinet.test` | `rahasia123` | Pak Ahmad |
| Siswa | `siswa@asinet.test` | `rahasia123` | Rani |
| Siswa (dibuat saat uji F2) | `budi@asinet.test` | `rahasia123` | Budi Santoso |
| Guru kedua (uji 10.6) | `guru2@asinet.test` | `rahasia123` | Bu Sari |
| Siswa tanpa enrollment (uji 6.3) | `uji63@asinet.test` | `rahasia123` | Uji 6.3 |

Data uji dibuat lewat `prisma/seed.mjs` (idempoten): 1 kelas "Aljabar Linear", 2 materi, 1 kuis "Kuis Aljabar 1" (2 soal, `maxAttempts = 3`).

---

## 3. Hasil Pengujian per Layar

### F1 — Login (`/login`)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 1.1 | Buka `/login` tanpa sesi | Form email + password tampil | **Lulus** |
| 1.2 | Login kredensial benar (siswa) | Masuk `/dashboard`, sidebar siswa | **Lulus** |
| 1.3 | Login kredensial benar (guru) | Masuk `/dashboard`, sidebar guru | **Lulus** |
| 1.4 | Login password salah | Pesan "Email atau kata sandi salah.", tetap di `/login` | **Lulus** |
| 1.5 | Akses `/dashboard` tanpa sesi | Redirect ke `/login?next=/dashboard` | **Lulus** |
| 1.6 | Buka `/login` saat sudah masuk | Redirect ke `/dashboard` | **Lulus** |
| 1.7 | Endpoint `/api/auth/csrf` | HTTP 200, JSON `csrfToken` | **Lulus** |
| 1.8 | Endpoint `/api/auth/session` | HTTP 200, objek `user{id,name,email,role}` | **Lulus** |

### F2 — Daftar Akun (`/daftar`)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 2.1 | Daftar dengan data valid (Budi Santoso, SISWA) | Akun dibuat + auto-login ke `/dashboard` | **Lulus** |
| 2.2 | Dasbor akun baru | 0 kelas, 0 kuis, rata-rata "—", 0 materi | **Lulus** |
| 2.3 | Daftar dengan email sudah terdaftar | Pesan "Email sudah terdaftar. Silakan masuk." | **Lulus** |
| 2.4 | Daftar tanpa centang syarat | Form ditolak browser — `checkValidity()` false, tetap di `/daftar`, akun tidak dibuat | **Lulus** |

### F3 — Dasbor (`/dashboard`)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 3.1 | Dasbor siswa (Budi, sebelum aktivitas) | 0/0/—/0 | **Lulus** |
| 3.2 | Dasbor siswa setelah 3 percobaan kuis + 2 materi | 1 kelas · **1** kuis · **83** rata-rata · **2** materi | **Lulus** (setelah bug #2 diperbaiki) |
| 3.3 | Dasbor guru | Metrik Kelas Diampu / Siswa Terdaftar / Total Materi / Total Kuis | **Lulus** |

### F4 — Kelas Saya (`/kelas`)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 4.1 | Siswa belum ikut kelas | "0 kelas diikuti" + daftar Kelas Tersedia | **Lulus** |
| 4.2 | Klik **Gabung** pada "Aljabar Linear" | Enrollment dibuat, metrik jadi "1 kelas diikuti" | **Lulus** |
| 4.3 | Gabung kelas yang sama dua kali | Ditolak; unique `(studentId, classId)` → Prisma P2002, baris tetap 1 | **Lulus** |

### F5 — Detail Kelas (`/kelas/[id]`)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 5.1 | Daftar materi tampil berurutan | "1. Persamaan Linear", "2. Sistem Linier" | **Lulus** |
| 5.2 | Klik materi 1 → panel detail | Judul + isi materi tampil | **Lulus** |
| 5.3 | Tandai materi 1 selesai | Metrik 0/2 → **1/2**, tombol jadi "Sudah selesai" | **Lulus** |
| 5.4 | Tandai materi 2 selesai | Metrik **2/2**, idempoten (klik ulang tidak menambah baris) | **Lulus** |
| 5.5 | Kuis pada kelas | Tombol "Kerjakan" mengarah ke `/kuis/[id]/kerjakan` | **Lulus** |

### F6 — Kerjakan Kuis (`/kuis/[id]/kerjakan`)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 6.1 | Buka kuis pertama kali | "Percobaan 1 dari 3", 2 soal, indikator "2 soal belum dijawab" | **Lulus** |
| 6.2 | Jawab semua lalu kirim | Redirect `/kuis/[id]/hasil?attempt=...` | **Lulus** |
| 6.3 | Akses kuis tanpa enrollment | Siswa `uji63@asinet.test` (0 enrollment) buka `/kuis/<id>/kerjakan` → **404** | **Lulus** |
| 6.4 | Percobaan ke-2 dan ke-3 | Nomor percobaan naik otomatis (server-side) | **Lulus** |
| 6.5 | Percobaan ke-4 setelah 3/3 | Halaman "Batas percobaan tercapai — Kamu sudah memakai 3 dari 3 percobaan." | **Lulus** |

### F7 — Hasil Kuis (`/kuis/[id]/hasil`)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 7.1 | Semua jawaban benar | Skor **100**, "2 benar · 0 salah", pill **Lulus** | **Lulus** |
| 7.2 | 1 benar 1 salah | Skor **50**, "1 benar · 1 salah", pill **Belum** | **Lulus** |
| 7.3 | Pembahasan per soal | "Jawabanmu 11 — kunci 11" untuk tiap soal | **Lulus** |
| 7.4 | Hasil percobaan lama tetap bisa dibuka | `?attempt=<id>` menampilkan skor percobaan tsb (uji: percobaan 1 → 100) | **Lulus** |

### F8 — Nilai & Riwayat (`/nilai`)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 8.1 | Rata-rata 3 percobaan (100, 100, 50) | **83** | **Lulus** |
| 8.2 | Kuis Dikerjakan | **1** (kuis unik, bukan jumlah percobaan) | **Lulus** (setelah bug #2 diperbaiki) |
| 8.3 | Percobaan Tersisa | **0** (3/3 terpakai) | **Lulus** (setelah bug #1 diperbaiki) |
| 8.4 | Tabel riwayat | 3 baris, urut terbaru dulu, kolom Percobaan "3 / 3" | **Lulus** |

### F9 — Buat Kelas (`/kelas/baru`, guru)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 9.1 | Guru buka `/kelas/baru` | Form tampil, HTTP 200 | **Lulus** |
| 9.2 | Simpan kelas valid | Kelas dibuat, redirect `/kelas/[id]/materi` | **Lulus** |
| 9.3 | Judul < 3 huruf | Pesan validasi Zod | **Lulus** |
| 9.4 | Siswa akses `/kelas/baru` | **307 → `/dashboard`** | **Lulus** |

### F10 — Kelola Materi (`/kelas/[id]/materi`, guru)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 10.1 | Daftar materi + tombol naik/turun/hapus | Tampil 2 materi dengan `orderIndex` 1,2 | **Lulus** |
| 10.2 | Tambah materi teks | Tersimpan, muncul di daftar siswa | **Lulus** |
| 10.3 | Tambah materi dengan URL video | Field `videoUrl` tersimpan, tampil "Embed video:" | **Lulus** |
| 10.4 | Naik/turun urutan | `orderIndex` tertukar, urutan berubah | **Lulus** |
| 10.5 | Hapus materi | Baris hilang (cascade juga hapus Progress) | **Lulus** |
| 10.6 | Guru lain akses kelas bukan miliknya | Guru 2 (`guru2@asinet.test`) buka `/kelas/<id-milik-guru-1>/materi` → **404** (`findFirst` ber-`teacherId` → `notFound()`) | **Lulus** |

### F11 — Buat Kuis + Soal (`/kelas/[id]/kuis/baru`, guru)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 11.1 | Buat kuis (judul, maxAttempts) | Kuis tersimpan, redirect ke halaman tambah soal | **Lulus** |
| 11.2 | Tambah soal + 2 opsi, tandai 1 benar | Soal & opsi tersimpan dengan `isCorrect` | **Lulus** |
| 11.3 | Soal tanpa opsi benar | Ditolak validasi ("Tandai satu jawaban benar.") | **Lulus** |
| 11.4 | Siswa akses `/kuis/baru` | **307 → `/dashboard`** | **Lulus** |

### F12 — Progres Siswa (`/kelas/[id]/progres`, guru)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 12.1 | Guru buka progres | Tabel siswa + materi selesai + skor kuis | **Lulus** |
| 12.2 | Siswa akses `/progres` | **307 → `/dashboard`** | **Lulus** |

### F13 — Profil (`/profil`)

| # | Skenario | Harapan | Hasil |
|---|---|---|---|
| 13.1 | Profil siswa | Nama, email, role "Siswa" | **Lulus** |
| 13.2 | Profil guru | Nama, email, role "Guru" | **Lulus** |
| 13.3 | Keluar (sign out) | Sesi terhapus, kembali ke `/login` | **Lulus** |

---

## 4. Pengujian Otorisasi (RBAC)

Tiga lapis: **middleware** → **`requireRole()` di server component/action** → **filter kepemilikan di query**.

| Aktor | Rute | Status | Redirect |
|---|---|---|---|
| Tanpa sesi | `/dashboard` | 307 | `/login?next=/dashboard` |
| Siswa | `/kelas` | 200 | — (daftar kelas siswa) |
| Siswa | `/kelas/baru` | **307** | `/dashboard` |
| Siswa | `/kelas/[id]/kuis/baru` | **307** | `/dashboard` |
| Siswa | `/kelas/[id]/progres` | **307** | `/dashboard` |
| Guru | `/kelas` | **307** | `/dashboard` |
| Guru | `/nilai` | **307** | `/dashboard` |
| Guru | `/kelas/baru` | 200 | — |
| Guru | `/profil` | 200 | — |

---

## 5. Integritas Data & Anti-Cheat

| # | Asersi | Cara verifikasi | Hasil |
|---|---|---|---|
| 5.1 | `isCorrect` tidak pernah dikirim ke browser siswa | Query halaman `/kerjakan` hanya `select { id, text }`; kunci hanya muncul di `/hasil` setelah submit | **Lulus** |
| 5.2 | Skor dihitung server-side | `submitQuiz` membandingkan `optionId` dengan kunci di DB, bukan nilai dari klien | **Lulus** |
| 5.3 | `attemptNo` dihitung server-side | `max(attemptNo) + 1` dalam transaksi; unique `(quizId, studentId, attemptNo)` mencegah duplikat | **Lulus** |
| 5.4 | Batas percobaan ditegakkan di server | `attemptNo > quiz.maxAttempts` → tolak, tidak hanya menyembunyikan tombol | **Lulus** |
| 5.5 | Password tidak pernah disimpan plaintext | Kolom `passwordHash`, bcrypt cost 10 | **Lulus** |

---

## 6. Bug yang Ditemukan dan Diperbaiki

### Bug #1 — "Percobaan Tersisa" salah hitung

**Berkas:** `app/nilai/page.tsx`
**Gejala:** Setelah 3 dari 3 percobaan dipakai, kartu "Percobaan Tersisa" menampilkan **3**, seharusnya **0**.
**Penyebab:** Nilai dijumlahkan per baris attempt (`2 + 1 + 0`), bukan per kuis.
**Perbaikan:** Dihitung per kuis memakai `Map<quizId, number>` — hanya attempt terbaru tiap kuis yang dipakai.

```ts
const sisaPerKuis = new Map<string, number>();
for (const a of attempts) {
  if (!sisaPerKuis.has(a.quizId)) sisaPerKuis.set(a.quizId, Math.max(0, a.quiz.maxAttempts - a.attemptNo));
}
const sisaPercobaan = Array.from(sisaPerKuis.values()).reduce((s, v) => s + v, 0);
```

**Verifikasi:** `/nilai` menampilkan `0`. **Lulus.**

### Bug #2 — "Kuis Dikerjakan" menghitung attempt, bukan kuis

**Berkas:** `app/nilai/page.tsx`, `app/dashboard/page.tsx`
**Gejala:** 1 kuis dikerjakan 3 kali menampilkan "Kuis Dikerjakan: **3**", seharusnya **1**.
**Penyebab:** Dasbor memakai `prisma.attempt.aggregate({ _count: { id: true } })`; `/nilai` memakai `attempts.length`.
**Perbaikan:** Keduanya dihitung dari himpunan `quizId` unik (`new Set(...).size`).

**Verifikasi:** `/nilai` → `1`, `/dashboard` → `1`. **Lulus.**

### Catatan build

`[...sisaPerKuis.values()]` memicu `TS2802` (butuh `downlevelIteration`). Diganti `Array.from(...)` — tanpa mengubah `tsconfig.json`. Build lolos.

---

## 7. Ringkasan Build

```
Route (app)                              Size     First Load JS
┌ ○ /                                    137 B          87.8 kB
├ ○ /_not-found                          875 B          88.5 kB
├ ƒ /api/auth/[...nextauth]              0 B                0 B
├ ƒ /daftar                              1.14 kB        97.5 kB
├ ƒ /dashboard                           913 B           100 kB
├ ƒ /kelas                               1.38 kB         100 kB
├ ƒ /kelas/[id]                          1.53 kB         101 kB
├ ƒ /kelas/[id]/kuis/baru                2.02 kB         101 kB
├ ƒ /kelas/[id]/materi                   2.07 kB         101 kB
├ ƒ /kelas/[id]/progres                  903 B           100 kB
├ ƒ /kelas/baru                          1.69 kB         101 kB
├ ƒ /kuis/[id]/hasil                     913 B           100 kB
├ ƒ /kuis/[id]/kerjakan                  1.89 kB         101 kB
├ ƒ /login                               1.04 kB        97.4 kB
├ ƒ /nilai                               903 B           100 kB
└ ƒ /profil                              903 B           100 kB
+ First Load JS shared by all            87.6 kB
ƒ Middleware                             165 kB
```

---

## 8. Cara Menjalankan Ulang

```bash
cd web
npm install                 # postinstall otomatis menjalankan prisma generate
cp .env.example .env        # lalu isi DATABASE_URL dan AUTH_SECRET
npx prisma migrate deploy   # atau: npx prisma migrate dev
npm run seed                # opsional: data contoh + akun uji
npm run dev                 # http://localhost:3000
```

---

## 9. Kesimpulan

Seluruh 13 layar (F1–F13) berfungsi sesuai rancangan Tahap 2. Otorisasi tiga lapis bekerja di kedua arah peran. Anti-cheat kuis (skor server-side, `attemptNo` server-side, batas percobaan) terverifikasi end-to-end. Dua bug pada agregasi metrik ditemukan saat pengujian, diperbaiki, dan diverifikasi ulang di browser. Build produksi lolos tanpa error.
