import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const serif = Playfair_Display({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-serif" });
const sans = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "Cely IA · Ton styliste personnel", template: "%s · Cely IA" },
  description: "Ton dressing dans ta poche, et une IA qui compose tes tenues en quelques secondes.",
  icons: { icon: "/assets/img/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#15120F", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
