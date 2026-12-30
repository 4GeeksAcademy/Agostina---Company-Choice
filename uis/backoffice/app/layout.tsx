import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Incidencias | TrackFlow",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <header className="site-header">
          <div className="header-inner">
            <Link className="brand" href="/incidents">Track<span>Flow</span></Link>
            <nav className="site-nav" aria-label="Navegación principal">
              <Link href="/incidents" aria-current="page">Incidencias</Link>
            </nav>
          </div>
        </header>
        <main className="workspace" id="contenido">{children}</main>
      </body>
    </html>
  );
}