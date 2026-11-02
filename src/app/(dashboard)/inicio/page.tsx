// src/app/(dashboard)/inicio/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_BASE_URL } from "@/lib/config";
import { AdminDashboard } from "@/features/dashboard/components/AdminDashboard";
import { ControlAsistencia } from "@/features/dashboard/components/ControlAsistencia";

async function getUserRole(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    console.warn("No se encontró token en cookies");
    return null;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      method: "GET",
      headers: {
        Cookie: `token=${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      console.error(`Backend respondió ${res.status}`);
      return null;
    }

    const data = await res.json();

    if (!data.rol) {
      console.error("Respuesta sin campo 'rol'");
      return null;
    }

    return data.rol;
  } catch (error) {
    console.error("Error obteniendo rol:", error);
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