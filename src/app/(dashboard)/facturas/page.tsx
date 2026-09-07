"use client";

import { FacturasContainer } from "@/features/facturas/components/FacturasContainer";

export default function FacturasPage() {
  return (
    <div className="relative w-full h-full min-h-screen bg-slate-50 dark:bg-background">
      <FacturasContainer />
    </div>
  );
}