"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    // Esto hace que al cargar la web, te mande directo a /login
    router.push("/login");
  }, [router]);

  return null; // No renderiza nada, solo redirige
}