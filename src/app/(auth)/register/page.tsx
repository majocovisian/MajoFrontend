import { HelpCircle } from "lucide-react"
import { ThemeToggle } from "@/app/(auth)/register/_components/ThemeToggle" // Ajusta la ruta según tu proyecto
import { SignupForm } from "@/app/(auth)/register/_components/signup-form"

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

      {/* COLUMNA IZQUIERDA (Se mantiene igual estructuralmente, pero la imagen se extiende por debajo) */}
      <div className="relative hidden lg:block lg:w-[45%] h-full shrink-0">
        <img src="/images/fondo.jpg" alt="Fondo" className="absolute top-0 left-0 h-full w-[150%] max-w-[150vw] object-cover dark:brightness-[0.3]" />
        <div className="absolute top-0 left-0 h-full w-[150%] max-w-[150vw] bg-gradient-to-t from-[#001a35]/90 via-transparent to-transparent z-10" />
      </div>

      {/* Curvita */}
      <div className="absolute top-0 right-0 bottom-0 w-full lg:w-[70%] bg-white dark:bg-slate-950 hidden lg:block curva-contenedor pointer-events-none z-20" />

      {/* COLUMNA DERECHA (Z-30 para estar por encima de todo) */}
      <div className="relative flex flex-col flex-1 h-full bg-slate-50/50 dark:bg-background lg:bg-transparent lg:dark:bg-transparent overflow-y-auto transition-colors duration-500 z-30">


        <div className="w-full max-w-4xl mx-auto px-6 pt-8 flex items-center justify-between shrink-0">
          {/* Logo con brillo ajustable para que no se pierda en fondo oscuro */}
          <img
            src="/images/logo-completo.png"
            alt="Majo Covisian"
            className="h-16 w-auto object-contain dark:brightness-110 dark:contrast-125"
          />

          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex-1 flex justify-center p-6 md:p-10">
          <div className="w-full max-w-4xl">
            <SignupForm />
            <div className="h-24" />
          </div>
        </div>
      </div>
    </div>
  )
}