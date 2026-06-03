// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import Script from "next/script"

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
        <html lang="es" className={`${inter.variable} h-full antialiased dark`} suppressHydrationWarning>
            
            <body className="h-full bg-white dark:bg-slate-950 font-sans transition-colors duration-300">
                <ThemeProvider>
                    <div
                        className="fixed inset-0 z-[-1] opacity-100 dark:opacity-20 pointer-events-none transition-opacity duration-300"
                        style={{
                            backgroundImage: "url('/images/edificioFondo.jpeg')",
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            backgroundRepeat: 'no-repeat'
                        }}
                    />
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}