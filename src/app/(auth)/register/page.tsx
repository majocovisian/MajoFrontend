import { HelpCircle } from "lucide-react"
import { ThemeToggle } from "@/app/(auth)/register/_components/ThemeToggle" // Ajusta la ruta según tu proyecto
import { SignupForm } from "@/app/(auth)/register/_components/signup-form"

export default function SignupPage() {
  return (
    <div className="fixed inset-0 flex w-full overflow-hidden bg-white dark:bg-slate-950">
      {/* COLUMNA IZQUIERDA (Se mantiene igual) */}
      <div className="relative hidden lg:block lg:w-[45%] h-full shrink-0">
        <img src="/images/fondo.jpg" alt="Fondo" className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.3]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#001a35]/90 via-transparent to-transparent z-10" />
      </div>

      {/* COLUMNA DERECHA */}
      <div className="flex flex-col flex-1 h-full bg-slate-50/50 dark:bg-background overflow-y-auto transition-colors duration-500">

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