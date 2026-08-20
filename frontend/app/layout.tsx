import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import PublicHeader from "./components/PublicHeader";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FrancoScience — Maîtrisez le français pour briller en sciences",
    template: "%s | FrancoScience",
  },
  description:
    "Test de positionnement gratuit, programmes par niveau et suivi parents pour réussir en Maths, Physique-Chimie et SVT.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${inter.variable} ${outfit.variable} antialiased`}>
      <body className="min-h-screen bg-[#f6f8fd] text-[#0f172a] antialiased">
        <PublicHeader />
        {children}
      </body>
    </html>
  );
}