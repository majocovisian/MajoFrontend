"use client";
import Image from "next/image";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { ThemeToggle } from "@/features/auth/components/ThemeToggle";

function AvisoSesionExpirada() {
  const params = useSearchParams();
  if (params.get("sesion") !== "expirada") return null;
  return (
    <div className="mb-5 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300">
      Tu sesión expiró por inactividad. Inicia sesión nuevamente.
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-white transition-colors duration-300 dark:bg-slate-950">
      <div className="absolute right-4 top-4 z-30">
        <ThemeToggle />
      </div>
      {/* La S original (clipPath) — solo se usa desde lg */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <clipPath id="s-curve" clipPathUnits="objectBoundingBox">
            <path d="M 0.15,0 C 0.0,0.3 0.3,0.7 0.15,1 L 1,1 L 1,0 Z" />
          </clipPath>
        </defs>
      </svg>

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