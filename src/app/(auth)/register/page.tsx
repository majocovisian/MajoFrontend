import { HelpCircle } from "lucide-react"
import Image from "next/image"
import { ThemeToggle } from "./_components/ThemeToggle"
import { SignupForm } from "./_components/signup-form"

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

      <div className="relative hidden lg:block lg:w-[45%] h-full shrink-0">
        <Image src="/images/fondoLogin.webp" alt="Fondo" fill className="object-cover dark:brightness-[0.3]" priority />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-[#001a35]/90 via-transparent to-transparent z-10" />
      </div>

      <div className="absolute top-0 right-0 bottom-0 w-full lg:w-[70%] bg-white dark:bg-slate-950 hidden lg:block curva-contenedor pointer-events-none z-20" />

      <div className="relative flex flex-col flex-1 h-full bg-slate-50/50 dark:bg-background lg:bg-transparent lg:dark:bg-transparent overflow-y-auto transition-colors duration-500 z-30">

        <div className="w-full max-w-4xl mx-auto px-6 pt-8 flex items-center justify-between shrink-0">
          <img
            src="/images/logo-completo.png"
            alt="Majo Covisian"
            className="h-16 w-auto object-contain dark:brightness-110 dark:contrast-125"
          />

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <HelpCircle className="w-5 h-5 text-slate-400" />
          </div>
        </div>

        <div className="flex-1 flex justify-center p-6 md:p-10">
          <div className="w-full max-w-4xl">
            <SignupForm />
            <div className="h-[100px] p-5 flex w-full items-center justify-center">
              <div className="flex gap-2 items-center">
                <small>¿Ya tienes una cuenta?</small>
                <a href="/login"><small className="font-bold text-blue-400 hover:underline">Inicia Sesion</small></a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}