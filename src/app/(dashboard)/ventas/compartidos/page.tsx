"use client";

import { CompartidosContainer } from "@/features/ventas/components/CompartidosContainer";

export default function CompartidosPage() {
  return (
    <div className="relative w-full h-full min-h-screen bg-slate-50 dark:bg-background">
      <CompartidosContainer origen="tablas" />
    </div>
  );
}
