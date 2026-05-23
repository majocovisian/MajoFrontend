import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { User, CalendarDays, Edit } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DialogClose } from "@/components/ui/dialog";
import type { Empleado } from "@/types/empleado.types";

interface EmpleadoViewModalProps {
  employee: Empleado | null;
  isOpen: boolean;
  onClose: (val: boolean) => void;
  onEditProfile: (e: Empleado) => void;
}

export function EmpleadoViewModal({ employee, isOpen, onClose, onEditProfile }: EmpleadoViewModalProps) {
  if (!employee) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[850px] p-0 bg-slate-50 rounded-3xl shadow-2xl border-none overflow-hidden font-inter">
        <DialogTitle className="sr-only">Perfil del Empleado</DialogTitle>
        <div className="flex flex-col h-full max-h-[90vh] overflow-y-auto">
          {/* Header Section */}
          <div className="bg-white p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative">
            <div className="flex items-center gap-6">
              <div className="relative">
                <Avatar className="h-28 w-28 rounded-2xl shadow-md border border-slate-100">
                  <AvatarImage src={employee.photo} alt={employee.name} className="object-cover" />
                  <AvatarFallback className="text-3xl bg-amber-100 text-amber-800 font-bold rounded-2xl">
                    {employee.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-green-500 border-2 border-white rounded-full flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">{employee.name}</h2>
                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100 font-bold px-2 py-0.5 text-[10px] uppercase shadow-none border-none">
                    {employee.status === 'Activo' ? 'En Servicio' : employee.status}
                  </Badge>
                </div>
                <p className="text-[#0061bd] font-bold text-sm">{employee.role}</p>
                <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 mt-2">
                  <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-md">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    ID: MC-00{employee.id}
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-md">
                    <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    Sede Central
                  </div>
                </div>
              </div>
            </div>

            <Button onClick={() => { onClose(false); onEditProfile(employee); }} className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-xl shadow-md h-10 px-5 hidden md:flex items-center gap-2">
              <Edit className="w-4 h-4" /> Editar Perfil
            </Button>
          </div>

          {/* Body Section */}
          <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <Card className="bg-white border-none shadow-sm rounded-2xl">
                <CardContent className="p-6">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-6">
                    <User className="w-4 h-4 text-[#0061bd]" /> Información Personal
                  </h3>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                        Correo Electrónico
                      </p>
                      <p className="text-sm font-semibold text-slate-800">{employee.name.toLowerCase().replace(/ /g, '')}@majocovisian.com</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                        Número de Teléfono
                      </p>
                      <p className="text-sm font-semibold text-slate-800">+34 912 345 678</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                        Dirección
                      </p>
                      <p className="text-sm font-semibold text-slate-800">Calle Principal 45, 28014<br />Madrid</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5c-1.1 0-2 .9-2 2v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
                        Contacto de Emergencia
                      </p>
                      <p className="text-sm font-semibold text-slate-800">Contacto Familiar<br /><span className="text-slate-500 font-normal text-xs">+34 900 111 222</span></p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-none shadow-sm rounded-2xl">
                <CardContent className="p-6">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-6">
                    <svg className="w-4 h-4 text-[#0061bd]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                    Información Laboral
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                        <CalendarDays className="w-3 h-3" /> Fecha de Ingreso
                      </p>
                      <p className="text-sm font-semibold text-slate-800">12 Ene 2018</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                        Departamento
                      </p>
                      <p className="text-sm font-semibold text-slate-800">{employee.area || "Operaciones"}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                        Tipo Contrato
                      </p>
                      <p className="text-sm font-semibold text-slate-800">Indefinido Completo</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="bg-[#0061bd] border-none shadow-md rounded-2xl text-white">
                <CardContent className="p-6">
                  <h3 className="text-[10px] font-bold text-blue-200 uppercase tracking-wider flex items-center gap-2 mb-4">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v18h18"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>
                    Rendimiento
                  </h3>
                  <div className="mb-4">
                    <span className="text-4xl font-black tracking-tight">94.2%</span>
                    <p className="text-xs text-blue-200 mt-1">Nivel de eficiencia este trimestre</p>
                  </div>
                  <div className="h-2 w-full bg-blue-400/30 rounded-full overflow-hidden">
                    <div className="h-full bg-white rounded-full" style={{ width: '94.2%' }}></div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#fffdf0] border border-amber-100 shadow-sm rounded-2xl">
                <CardContent className="p-6">
                  <h3 className="text-[10px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-2 mb-4">
                    <CalendarDays className="w-4 h-4" /> Control de Vacaciones
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-semibold text-amber-900/70">Días Disponibles</span>
                      <span className="font-black text-amber-600">14</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-semibold text-amber-900/70">Días Usados</span>
                      <span className="font-black text-amber-600">6</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-none shadow-sm rounded-2xl text-center flex flex-col justify-center items-center p-6 h-24">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Próxima Evaluación</p>
                <p className="text-sm font-black text-slate-800">24 Oct, 2024</p>
              </Card>
            </div>
          </div>

          <div className="px-6 py-4 md:px-8 border-t border-slate-200 bg-white flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                Imprimir PDF
              </button>
              <button className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                Compartir
              </button>
            </div>
            <DialogClose asChild>
              <Button className="bg-[#e2e8f0] hover:bg-[#cbd5e1] text-slate-700 font-bold px-6 rounded-lg shadow-sm">
                CERRAR
              </Button>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
