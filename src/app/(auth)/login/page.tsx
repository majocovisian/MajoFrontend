"use client"

import { LoginForm } from "@/app/(auth)/login/_components/login-form"

export default function LoginPage() {
  return (
    <div className="relative min-h-screen bg-white md:bg-gray-50 flex">
      <svg width="0" height="0" className="absolute">
        <defs>
          <clipPath id="s-curve" clipPathUnits="objectBoundingBox">
            <path d="M 0.15,0 C 0.0,0.3 0.3,0.7 0.15,1 L 1,1 L 1,0 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="absolute inset-y-0 left-0 w-[50%] lg:w-[60%] hidden md:block overflow-hidden">
        <img
          src="/images/logo.webp"
          alt="Logo"
          className="h-full w-full object-cover object-center"
        />
      </div>

      <div className="absolute top-0 right-0 bottom-0 w-full md:w-[60%] lg:w-[55%] bg-white hidden md:block curva-contenedor" />

      <div className="relative z-10 w-full md:w-[50%] lg:w-[45%] ml-auto bg-white md:bg-transparent flex items-center justify-center p-8">
        <div className="w-full max-w-[400px]">
          <LoginForm />
        </div>
      </div>
    </div>
  )
}



