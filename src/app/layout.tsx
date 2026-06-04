// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    weight: ["400", "500", "600", "700", "900"],
});

export const metadata: Metadata = {
    title: "Majo Covisian Group",
    icons: "images/logo-icono.png"
};


export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="es" suppressHydrationWarning>
            <body className="h-full bg-white dark:bg-slate-950 font-sans">
                {/* Intentaremos un enfoque más seguro sin pasar configuraciones complejas */}
                <ThemeProvider>
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}