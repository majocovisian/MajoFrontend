// app/page.tsx
import { redirect } from "next/navigation"

export default function RootPage() {
  // Esto enviará al usuario directamente al registro al entrar a la web
  redirect("/login")
}