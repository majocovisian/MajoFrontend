"use client";

import { Suspense } from "react";
import { TareasContainer } from "@/features/tareas/components/TareasContainer";

export default function TareasPage() {
  return (
    <Suspense fallback={null}>
      <TareasContainer />
    </Suspense>
  );
}
