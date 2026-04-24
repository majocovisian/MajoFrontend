import { AdminDashboard } from "../_components/adminDashboard";
import { EmpleadoDashboard } from "../_components/empleadoDashboard";

export default function DashboardPage() {
    // Aquí obtendrías el rol de tu sesión o base de datos
    // Ejemplo ficticio:
    const userRole = "admin";

    return (
        <>
            {userRole === "admin" ? (
                <AdminDashboard />
            ) : userRole === "supervisor" ? (
                <div>
                    <h1>Bienvenido al Panel de Supervisor</h1>
                </div>
            ) : (
                <EmpleadoDashboard />
            )}
        </>
    );
}