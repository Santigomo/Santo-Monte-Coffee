import type { Metadata, Viewport } from "next";
import { clasesFuentes } from "@/lib/fuentes";
import "../../globals.css";
import "../../admin.css";

export const metadata: Metadata = {
  title: "Panel · Santo Monte",
  robots: { index: false, follow: false },
  // Ícono propio para "instalar" el panel en la pantalla de inicio del celular.
  icons: { apple: "/apple-icon.png" },
  appleWebApp: { capable: true, title: "Santo Monte", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { themeColor: "#0e0d0b" };

export default function LayoutPanel({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO" className={clasesFuentes}>
      <body className="panel-admin">{children}</body>
    </html>
  );
}
