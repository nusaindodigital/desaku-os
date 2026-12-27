import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DESAKU OS — Urusan Desa, Lebih Mudah",
  description: "Workspace terpadu untuk tata kelola dan pelayanan pemerintahan desa.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
