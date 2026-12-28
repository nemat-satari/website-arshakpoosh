import { brand } from "@/lib/brand";
import type { Metadata } from "next";
import "@fontsource/vazirmatn/400.css";
import "@fontsource/vazirmatn/500.css";
import "@fontsource/vazirmatn/600.css";
import "@fontsource/vazirmatn/700.css";
import "@fontsource/lalezar/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${brand.name} | ${brand.tagline}`, template: `%s | ${brand.name}` },
  icons: { icon: brand.mark },
  metadataBase: new URL(brand.origin),
  openGraph: { locale: "fa_IR", type: "website", siteName: brand.name },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
