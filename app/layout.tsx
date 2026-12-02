import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KriptoLab",
  description: "Kriptografiya usullari fani bo'yicha virtual amaliy laboratoriya",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0e1320" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <body>{children}</body>
    </html>
  );
}
