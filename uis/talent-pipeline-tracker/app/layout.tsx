import type { Metadata } from "next";
import Link from "next/link";
import { Boxes, UsersRound } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Talent Pipeline | TrackFlow",
  description: "Gestión de candidaturas de TrackFlow",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <header className="topbar">
          <Link className="brand" href="/"><span className="brand-mark"><Boxes size={21} /></span><span>trackflow<span className="brand-dot">.</span></span></Link>
          <span className="topbar-divider" />
          <span className="workspace-name"><UsersRound size={16} /> People &amp; Talent</span>
          <span className="office-label">Zaragoza <span className="office-dot" /></span>
        </header>
        <main className="workspace">{children}</main>
      </body>
    </html>
  );
}