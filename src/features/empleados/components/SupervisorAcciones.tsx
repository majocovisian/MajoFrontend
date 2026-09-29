"use client";
import React, { useCallback, useEffect, useState } from "react";
import { ClipboardCheck, KeyRound, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { getSocketEmpleados, offReconnect } from "@/lib/socket";
import { empleadosService } from "@/features/empleados/services/empleadosService";
import { EmpleadoSignupModal } from "@/features/empleados/components/EmpleadoSignupModal";
import { RegistrationRequestsPanel } from "@/features/empleados/components/RegistrationRequestsPanel";
import type {
    CodigoRegistroDiario,
    SolicitudRegistroEmpleado,
} from "@/types/empleado.types";

export function SupervisorAcciones() {
    const [code, setCode] = useState<CodigoRegistroDiario | null>(null);
    const [requests, setRequests] = useState<SolicitudRegistroEmpleado[]>([]);
    const [createOpen, setCreateOpen] = useState(false);
    const [approvalsOpen, setApprovalsOpen] = useState(false);

    const cargar = useCallback(async () => {
        try {
            setCode(await empleadosService.getCodigo());
        } catch {
            /* sin permiso de código: no se muestra */
        }
        try {
            setRequests(await empleadosService.getSolicitudes());
        } catch {
            /* idem */
        }
    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    // Tiempo real: recarga al llegar/cambiar una solicitud (sin F5)
    useEffect(() => {
        const onReconnect = () => cargar();
        const socket = getSocketEmpleados(onReconnect);
        if (!socket) return;

        const onNueva = () => {
            cargar();
            toast.info("Nueva solicitud de registro pendiente");
        };
        socket.on("solicitudes_cambio", cargar);
        socket.on("solicitud_nueva", onNueva);

        return () => {
            socket.off("solicitudes_cambio", cargar);
            socket.off("solicitud_nueva", onNueva);
            offReconnect("empleados", onReconnect);
        };
    }, [cargar]);

    const pending = requests.filter((r) => r.estado === "Pendiente").length;

    const approve = async (id: number) => {
        try {
            const solicitud = requests.find((r) => r.id === id);
            await empleadosService.aprobarSolicitud(id);
            if (solicitud?.email) {
                await empleadosService.marcarCreadoPor(solicitud.email).catch(() => { });
            }
            toast.success("Cuenta aprobada y activada");
            cargar();
        } catch (e: any) {
            toast.error(e?.response?.data?.message || "No se pudo aprobar");
        }
    };

    const reject = async (id: number) => {
        try {
            await empleadosService.rechazarSolicitud(
                id,
                "Rechazado por supervisión.",
            );
            toast.success("Solicitud rechazada");
            cargar();
        } catch (e: any) {
            toast.error(e?.response?.data?.message || "No se pudo rechazar");
        }
    };

    const remove = async (id: number) => {
        try {
            await empleadosService.borrarSolicitud(id);
            cargar();
        } catch {
            /* opcional para supervisor */
        }
    };

    return (
        <div className="flex flex-wrap items-center justify-end gap-2">
            {/* ✅ Código diario visible para el supervisor */}
            {code?.codigo && code.codigo !== "—" && (
                <span
                    title="Código diario de registro"
                    className="inline-flex items-center gap-2 rounded-full border border-[#004a99]/20 bg-[#004a99]/5 px-3 py-1.5 font-mono text-sm font-black tracking-widest text-[#004a99] dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300"
                >
                    <KeyRound size={14} /> {code.codigo}
                </span>
            )}

            <Button
                onClick={() => setCreateOpen(true)}
                className="rounded-full bg-[#004a99] px-4 py-2 text-xs font-black uppercase text-white shadow-md hover:bg-[#0056b3]"
            >
                <UserPlus size={14} className="mr-1.5" /> Crear empleado
            </Button>

            <Button
                onClick={() => setApprovalsOpen(true)}
                variant="outline"
                className="rounded-full border-amber-200 bg-amber-50 px-4 py-2 text-xs font-black uppercase text-amber-700 hover:bg-amber-100"
            >
                <ClipboardCheck size={14} className="mr-1.5" /> Aprobar creación
                {pending > 0 && (
                    <span className="ml-1.5 rounded-full bg-red-500 px-1.5 py-0.5 text-[9px] font-black text-white">
                        {pending}
                    </span>
                )}
            </Button>

            {/* ✅ Crear sin código (igual que admin) */}
            <EmpleadoSignupModal
                isOpen={createOpen}
                onClose={() => setCreateOpen(false)}
            />

            {/* ✅ Lista de solicitudes: aprobar / rechazar */}
            <Dialog open={approvalsOpen} onOpenChange={setApprovalsOpen}>
                <DialogContent className="sm:max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-0 shadow-2xl">
                    <DialogHeader className="border-b border-slate-200 bg-white px-6 py-5 text-left">
                        <DialogTitle className="text-xl font-black uppercase text-[#004a99]">
                            Aprobar creación de cuenta
                        </DialogTitle>
                        <DialogDescription className="mt-1 text-sm font-medium text-slate-500">
                            Revisa las solicitudes registradas con el código diario. Al
                            aprobar, la cuenta queda activa y figurará como creada por ti.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="max-h-[65vh] overflow-y-auto p-5">
                        <RegistrationRequestsPanel
                            requests={requests}
                            onApprove={approve}
                            onReject={reject}
                            onRemove={remove}
                        />
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}