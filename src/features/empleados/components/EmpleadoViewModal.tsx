import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  User,
  CalendarDays,
  Edit,
  Mail,
  Phone,
  MapPin,
  FileText,
  CreditCard,
  Clock,
  Building2,
  Baby,
  Briefcase,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DialogClose } from "@/components/ui/dialog";
import type { Empleado } from "@/types/empleado.types";
import { HijosEmpleadoModal } from "@/features/empleados/components/HijosEmpleadoModal";
import { empleadosService } from "../services/empleadosService";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { getAvatarUrl, getInitials } from "@/lib/media";

interface EmpleadoViewModalProps {
  employee: Empleado | null;
  isOpen: boolean;
  onClose: (val: boolean) => void;
  onEditProfile: (e: Empleado) => void;
}

// ✅ Revelado bajo demanda: la contraseña no viaja en el listado general de empleados
function PasswordReveal({ employeeId }: { employeeId: number }) {
  const [visible, setVisible] = useState(false);
  const [password, setPassword] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (visible) {
      setVisible(false);
      return;
    }
    if (password === null) {
      setLoading(true);
      try {
        const res = await empleadosService.obtenerPassword(employeeId);
        setPassword(res.password || "—");
      } catch {
        setPassword("—");
      } finally {
        setLoading(false);
      }
    }
    setVisible(true);
  };

  return (
    <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-md">
      <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
      <span className="font-mono text-xs font-semibold tracking-wider text-slate-600 dark:text-slate-300">
        {loading ? "Cargando..." : visible ? password : "••••••••"}
      </span>
      <button
        type="button"
        onClick={toggle}
        aria-label={visible ? "Ocultar contraseña" : "Ver contraseña"}
        title={visible ? "Ocultar contraseña" : "Ver contraseña"}
        className="text-slate-400 hover:text-[#0061bd] dark:text-slate-500 dark:hover:text-[#5C9DFF] cursor-pointer"
      >
        {visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}

export function EmpleadoViewModal({
  employee,
  isOpen,
  onClose,
  onEditProfile,
}: EmpleadoViewModalProps) {
  // ✅ Estado del modal de hijos (antes del early return, por reglas de hooks)
  const [hijosOpen, setHijosOpen] = useState(false);
  const { role } = useLayoutSession();

  if (!employee) return null;

  const isAdmin = role === "admin";

  // ✅ Lista de hijos (viene del backend; si no tiene, llega vacía)
  const hijos = (employee as any)?.hijos ?? [];

  const direccion = [
    employee.direccion,
    employee.distrito,
    employee.nacionalidad,
  ]
    .filter(Boolean)
    .join(", ");

  const avatarSrc = getAvatarUrl(employee.photo) ?? undefined;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[850px] p-0 bg-slate-50 dark:bg-[#0b1120] rounded-3xl shadow-2xl border-none dark:border dark:border-white/10 overflow-hidden font-inter">
          <DialogTitle className="sr-only">Perfil del Empleado</DialogTitle>
          <div className="flex flex-col h-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-28 w-28 rounded-2xl shadow-md border border-slate-100 dark:border-white/10">
                  <AvatarImage
                    src={avatarSrc}
                    alt={employee.name}
                    className="object-cover"
                  />
                  <AvatarFallback className="text-3xl bg-amber-100 text-amber-800 font-bold rounded-2xl dark:bg-amber-500/20 dark:text-amber-300">
                    {getInitials(employee.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                      {employee.name}
                    </h2>
                    <Badge
                      className={
                        employee.status === "Activo"
                          ? "bg-green-100 text-green-700 font-bold px-2 py-0.5 text-[10px] uppercase shadow-none border-none dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "bg-slate-100 text-slate-600 font-bold px-2 py-0.5 text-[10px] uppercase shadow-none border-none dark:bg-white/10 dark:text-slate-300"
                      }
                    >
                      {employee.status}
                    </Badge>
                  </div>
                  <p className="text-[#0061bd] dark:text-[#5C9DFF] font-bold text-sm">
                    {employee.role} · {employee.type}
                  </p>
                  {isAdmin && <PasswordReveal employeeId={employee.id} />}
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400 mt-2">
                    <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-md">
                      <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />{" "}
                      {employee.horario || "Sin horario"}
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-md">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      {employee.origenRegistro === "auto_registro"
                        ? "Auto-registro"
                        : "Alta por admin"}
                    </div>
                  </div>
                </div>
              </div>

              {/* ✅ Botones de acción: Ver hijos (condicional) + Editar Perfil */}
              <div className="flex flex-col gap-3">
                {hijos.length > 0 && (
                  <Button
                    onClick={() => setHijosOpen(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md h-10 px-5 flex items-center gap-2"
                  >
                    <Baby className="w-4 h-4" /> Ver hijos ({hijos.length})
                  </Button>
                )}
                <Button
                  onClick={() => {
                    onClose(false);
                    onEditProfile(employee);
                  }}
                  className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-xl shadow-md h-10 px-5 hidden md:flex items-center gap-2"
                >
                  <Edit className="w-4 h-4" /> Editar Perfil
                </Button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <Card className="bg-white dark:bg-slate-900 border-none shadow-sm rounded-2xl">
                  <CardContent className="p-6">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2 mb-6">
                      <User className="w-4 h-4 text-[#0061bd] dark:text-[#5C9DFF]" /> Información
                      Personal
                    </h3>
                    <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1 mb-1">
                          <Mail className="w-3 h-3" /> Correo
                        </p>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {employee.email || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1 mb-1">
                          <Phone className="w-3 h-3" /> Teléfono
                        </p>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {employee.telefono || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1 mb-1">
                          <MapPin className="w-3 h-3" /> Dirección
                        </p>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {direccion || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1 mb-1">
                          <FileText className="w-3 h-3" /> Documento
                        </p>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {employee.dni
                            ? `${employee.tipoDocumento ?? "DNI"} · ${employee.dni}`
                            : "—"}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white dark:bg-slate-900 border-none shadow-sm rounded-2xl">
                  <CardContent className="p-6">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2 mb-6">
                      <CalendarDays className="w-4 h-4 text-[#0061bd] dark:text-[#5C9DFF]" />{" "}
                      Información Laboral
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">
                          Ingreso
                        </p>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {employee.fechaIngreso || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">
                          Tipo de Empleado
                        </p>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {employee.role || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">
                          Horario
                        </p>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {employee.horario || "—"}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                {(employee as any).practica && (
                  <Card className="bg-white dark:bg-slate-900 border-none shadow-sm rounded-2xl">
                    <CardContent className="p-6">
                      <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2 mb-6">
                        <Briefcase className="w-4 h-4 text-[#0061bd] dark:text-[#5C9DFF]" /> Información
                        de Prácticas
                      </h3>
                      <div className="grid grid-cols-2 gap-y-4 gap-x-4">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">Institución</p>
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                            {(employee as any).practica.instituto || (employee as any).practica.institucion || "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">Carrera</p>
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                            {(employee as any).practica.carrera || "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">Ciclo</p>
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                            {(employee as any).practica.ciclo || "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">Periodo</p>
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                            {(employee as any).practica.inicio ?? "—"} → {(employee as any).practica.fin ?? "—"}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
              <div className="space-y-6">
                <Card className="bg-[#0061bd] dark:bg-[#0b3e7a] border-none shadow-md rounded-2xl text-white">
                  <CardContent className="p-6">
                    <h3 className="text-[10px] font-bold text-blue-200 uppercase tracking-wider flex items-center gap-2 mb-4">
                      <CreditCard className="w-4 h-4" /> Cuenta Bancaria
                    </h3>
                    <p className="text-2xl font-black tracking-tight">
                      {employee.banco || "—"}
                    </p>
                    <p className="text-xs text-blue-200 mt-1 font-mono">
                      {employee.cci || "Sin CCI registrado"}
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-white dark:bg-slate-900 border-none shadow-sm rounded-2xl text-center flex flex-col justify-center items-center p-6 h-24">
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                    Usuario de Red
                  </p>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-200">
                    {employee.usuarioRed || "—"}
                  </p>
                </Card>
              </div>
            </div>

            <div className="px-6 py-4 md:px-8 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 flex justify-end">
              <DialogClose asChild>
                <Button className="bg-[#e2e8f0] hover:bg-[#cbd5e1] dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 font-bold px-6 rounded-lg shadow-sm">
                  CERRAR
                </Button>
              </DialogClose>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ✅ MODAL DE HIJOS (solo se abre con el botón) */}
      <HijosEmpleadoModal
        open={hijosOpen}
        onOpenChange={setHijosOpen}
        hijos={hijos}
        empleadoNombre={employee.name}
      />
    </>
  );
}