// src/app/menu_principal/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/features/dashboard/components/AdminDashboard";
import { ControlAsistencia } from "@/features/dashboard/components/ControlAsistencia";

async function getUserRole(): Promise<string | null> {
  const cookieStore = await cookies();
  
  const token = cookieStore.get("token")?.value;

  if (!token) {
    console.warn("[MenuPrincipal] No se encontró token en cookies");
    return null;
  }

  try {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.majocovisian.es/api";

    // Llamada segura al backend con headers explícitos
    const res = await fetch(`${apiUrl}/auth/me`, {
      method: "GET",
      headers: {
        Cookie: `token=${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store", // Evita caché obsoleta de sesiones
    });

    if (!res.ok) {
      console.error(`[MenuPrincipal] Backend respondió ${res.status}`);
      return null;
    }

    const data = await res.json();

    // Validación defensiva del rol
    if (!data.rol) {
      console.error("[MenuPrincipal] Respuesta sin campo 'rol'");
      return null;
    }

    return data.rol;
  } catch (error) {
    console.error("[MenuPrincipal] Error obteniendo rol:", error);
    return null;
  }
}

export default async function DashboardPage() {
  const role = await getUserRole();

  if (!role) {
    redirect("/login");
  }

  const normalizedRole = role.trim().toLowerCase();
  if (normalizedRole === "admin") {
    return <AdminDashboard />;
  }

  return <ControlAsistencia />;
}
