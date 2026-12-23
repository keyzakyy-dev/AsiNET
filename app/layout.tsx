import type { Metadata } from "next";
import { Inter, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

// Design system Tahap 2 menetapkan tipografi Inter. Sebelumnya font Geist
// di-load tapi tidak pernah dipakai karena globals.css memanggil "Inter".
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// Display face khusus judul besar di layar autentikasi (logo & headline login).
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AsiNET · Perancangan Sistem",
  description: "Platform e-learning: arsitektur, database, UML, UI/UX & wireframe",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${bricolage.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
