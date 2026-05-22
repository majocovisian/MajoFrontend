"use client"

import fondoLogin from "./images/fondoLogin.webp"
import { LoginForm } from "@/app/(auth)/login/_components/login-form"

export default function LoginPage() {
  return (
    <div className="relative min-h-screen bg-white dark:bg-slate-950 md:bg-gray-50 dark:md:bg-slate-900 flex transition-colors duration-300">
      <svg width="0" height="0" className="absolute">
        <defs>
          <clipPath id="s-curve" clipPathUnits="objectBoundingBox">
            <path d="M 0.15,0 C 0.0,0.3 0.3,0.7 0.15,1 L 1,1 L 1,0 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="absolute inset-y-0 left-0 w-[55%] lg:w-[65%] hidden md:block overflow-hidden">
        <img
          src="/images/fondo.jpg"
          alt="Fondo de Login"
          className="h-full w-full object-cover object-center dark:brightness-50"
        />
      </div>

      <div className="absolute top-0 right-0 bottom-0 w-full md:w-[55%] lg:w-[48%] bg-white dark:bg-slate-950 hidden md:block curva-contenedor" />

      <div className="relative z-10 w-full md:w-[50%] lg:w-[40%] ml-auto bg-white dark:bg-slate-950 md:bg-transparent dark:md:bg-transparent flex items-center justify-center p-8">
        <div className="w-full max-w-[400px] ">
          <LoginForm />
        </div>
      </div>
    </div>
  )
}



