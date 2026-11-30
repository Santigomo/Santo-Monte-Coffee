import type { Metadata, Viewport } from "next";
import { Marco } from "@/components/sitio/Marco";

export const metadata: Metadata = { metadataBase: new URL(process.env.NEXT_PUBLIC_SITIO_URL ?? "https://santomontecoffee.online") };
export const viewport: Viewport = { themeColor: "#2f3b2a" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Marco lang="es">{children}</Marco>;
}
