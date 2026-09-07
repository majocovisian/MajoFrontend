"use client";

import { NoticiaContainer } from "@/features/noticias/components/NoticiaContainer";

export default function NoticiasPage() {
  return (
    <div className="relative w-full h-full min-h-screen bg-slate-50 dark:bg-background">
      <NoticiaContainer />
    </div>
  );
}