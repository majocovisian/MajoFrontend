import { HelpCircle } from "lucide-react";
import { ThemeToggle } from "@/features/auth/components/ThemeToggle";
import { SignupForm } from "@/features/auth/components/SignupForm";
import Image from "next/image";

export default function SignupPage() {
  return (
    <div className="fixed inset-0 flex w-full overflow-hidden bg-white dark:bg-slate-950">
      <svg width="0" height="0" className="absolute">
        <defs>
          <clipPath id="s-curve" clipPathUnits="objectBoundingBox">
            <path d="M 0.15,0 C 0.0,0.3 0.3,0.7 0.15,1 L 1,1 L 1,0 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="relative hidden h-full w-[45%] shrink-0 lg:block">
        <Image
          src="/images/fondoLogin.webp"
          alt="Fondo"
          fill
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover dark:brightness-[0.3]"
          priority
        />
        <div className="absolute left-0 top-0 z-10 h-full w-full bg-gradient-to-t from-[#001a35]/90 via-transparent to-transparent" />
      </div>

      <div className="curva-contenedor pointer-events-none absolute bottom-0 right-0 top-0 z-20 hidden w-full bg-white dark:bg-slate-950 lg:block lg:w-[70%]" />

      <div className="relative z-30 flex h-full flex-1 flex-col overflow-y-auto bg-slate-50/50 transition-colors duration-500 dark:bg-background lg:bg-transparent lg:dark:bg-transparent">
        <div className="mx-auto flex w-full max-w-4xl shrink-0 items-center justify-between px-6 pt-8">
          <img
            src="/images/logo-completo.png"
            alt="Majo Covisian"
            className="h-16 w-auto object-contain dark:brightness-110 dark:contrast-125"
          />
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <HelpCircle className="h-5 w-5 text-slate-400" />
          </div>
        </div>

        <div className="flex flex-1 justify-center p-6 md:p-10">
          <div className="w-full max-w-4xl">
            <SignupForm />
            <div className="flex h-[100px] w-full items-center justify-center p-5">
              <div className="flex items-center gap-2">
                <small>¿Ya tienes una cuenta?</small>
                <a href="/login">
                  <small className="font-bold text-blue-400 hover:underline">
                    Inicia Sesion
                  </small>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
