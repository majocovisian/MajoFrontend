// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700", "900"],
});

export const metadata: Metadata = {
  title: "Majo Covisian Group",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} h-full antialiased`}>
      <body className="h-full bg-background font-sans">
        <TooltipProvider delayDuration={0}>
          {/* AQUÍ NO VAN SIDEBARS, solo el contenido de las páginas */}
          {children}
        </TooltipProvider>
      </body>
    </html>
  );
}