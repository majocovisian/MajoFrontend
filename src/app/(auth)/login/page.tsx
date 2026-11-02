"use client";
import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { ThemeToggle } from "@/features/auth/components/ThemeToggle";
import { AvisoSesionExpirada } from "@/features/auth/components/AvisoSesionExpirada";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-white transition-colors duration-300 dark:bg-slate-950">
      <div className="absolute right-4 top-4 z-30">
        <ThemeToggle />
      </div>
      {/* 1️⃣ Imagen: izquierda desde md, oculta en móvil */}
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[55%] select-none overflow-hidden md:block lg:w-[65%]">
        <Image
          src="/images/fondoLogin.webp"
          alt="Fondo de Login"
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 55vw, 65vw"
          priority
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          className="object-cover object-center dark:brightness-50"
        />
      </div>

      {/* 2️⃣ PANEL CON CURVA S — visible solo en lg+ */}
      <div
        className="absolute inset-y-0 right-0 hidden w-[58%] bg-white dark:bg-slate-950 lg:block lg:w-[48%]"
        style={{ clipPath: "url(#s-curve)" }}
      />

      {/* 3️⃣ PANEL RECTO — visible SOLO entre md y lg (la "curva aplastada") */}
      <div className="absolute inset-y-0 right-0 hidden w-[58%] bg-white dark:bg-slate-950 md:block lg:hidden" />

      {/* 4️⃣ Overlay de legibilidad (solo móvil) */}
      <div className="absolute inset-0 bg-white/75 backdrop-blur-sm dark:bg-slate-950/80 md:hidden" />

      {/* 5️⃣ Contenido fluido: se adapta al tamaño disponible */}
      <div className="relative z-10 flex min-h-screen w-full items-center justify-center px-6 py-12 md:ml-auto md:w-[52%] md:px-10 md:py-0 lg:w-[42%] lg:px-8 xl:w-[40%]">
        <div className="w-full max-w-md">
          <Suspense>
            <AvisoSesionExpirada />
          </Suspense>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}