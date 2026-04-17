import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";

import { Navbar } from "@/components/shared/navbar";
import { SidebarMajo } from "@/components/shared/sidebarmajo";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
    subsets: ["latin"],
    display: "swap",
    variable: "--font-inter",
    // Añade esto si sientes que los grosores no se aplican:
    weight: ["400", "500", "600", "700", "900"],
});

export const metadata: Metadata = {
    title: "Majo Covisian - Dashboard",
    description: "Sistema de gestión de asistencia",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="es" className={`${inter.variable} h-full antialiased`}>
            <body className="h-full font-sans overflow-hidden">
                <div
                    className="fixed inset-0 z-[-1] opacity-100 pointer-events-none"
                    style={{
                        backgroundImage: "url('/images/edificioFondo.jpeg')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat'
                    }}
                />

                <SidebarProvider
                    style={{
                        "--sidebar-width": "14rem",
                        "--sidebar-width-icon": "4rem"
                    } as React.CSSProperties}
                >
                    <TooltipProvider delayDuration={0}>
                        <div className="flex h-full w-full">
                            <SidebarMajo />
                            <main className="relative flex flex-1 flex-col overflow-hidden" >
                                <Navbar />
                                {/* CAMBIO CLAVE: Quitamos 'bg-white' y ponemos 'bg-transparent' */}
                                <div className="flex-1 overflow-y-auto bg-transparent p-6 md:p-10">
                                    {children}
                                </div>
                            </main>
                        </div>
                    </TooltipProvider>
                </SidebarProvider>
            </body>
        </html>
    );
} 