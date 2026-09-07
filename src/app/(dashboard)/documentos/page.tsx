"use client";

import { DocumentosContainer } from "@/features/documentos/components/DocumentosContainer";

export default function DocumentosPage() {
  return (
    <div className="relative w-full h-full min-h-screen bg-slate-50 dark:bg-background">
      <DocumentosContainer />
    </div>
  );
}