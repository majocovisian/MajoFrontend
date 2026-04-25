"use client"

import type { Metadata } from "next";
import { Navbar } from "@/components/shared/navbar";
import { SidebarMajo } from "@/components/shared/sidebarmajo";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <SidebarProvider
            style={{
                "--sidebar-width": "14rem",
                "--sidebar-width-icon": "4rem"
            } as React.CSSProperties}
        >
            <TooltipProvider delayDuration={0}>
                <div className="flex h-screen w-full overflow-hidden bg-transparent">
                    {/* 1. Sidebar Fijo a la izquierda */}
                    <SidebarMajo />

                    {/* 2. Contenedor de la derecha (Navbar + Contenido) */}
                    <div className="flex flex-1 flex-col min-w-0">
                        
                        {/* 3. Navbar (Si es 'fixed' en su componente, aquí le daremos altura) */}
                        <div className="h-16 w-full shrink-0"> 
                           <Navbar />
                        </div>

                        {/* 4. Área de Contenido con Scroll Propio */}
                        <main className="flex-1 overflow-y-auto p-6 md:p-10 relative">
                            <div className="mx-auto max-w-7xl">
                                {children}
                            </div>
                        </main>
                    </div>
                </div>
            </TooltipProvider>
        </SidebarProvider>
    );
}
