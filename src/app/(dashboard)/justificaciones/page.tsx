"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FileText, Download, Edit, Users, Calendar, Briefcase, Paperclip } from "lucide-react";
import { Label } from "@/components/ui/label";

// Mock data
const mockJustificaciones = [
  {
    id: 1,
    empleado: "José Carlos Mariátegui",
    codigo: "1 - Codigo",
    estado: "Pendiente",
    tipo: "Cita medica",
    casos: 1,
    fechas: "2025-04-01 - 2025-12-31 subido",
    casoDetalle: "Tuvo una cita medica el día laboral.",
    documento: "Certificado_Medico.pdf",
    dept: "Depto. Operaciones"
  },
  {
    id: 2,
    empleado: "José Carlos Mariátegui",
    codigo: "2 - Codigo",
    estado: "Pendiente",
    tipo: "Cita medica",
    casos: 1,
    fechas: "2025-04-01 - 2025-12-31 subido",
    casoDetalle: "Tuvo una cita medica el día laboral.",
    documento: "Certificado_Medico_v2.pdf",
    dept: "Depto. Operaciones"
  },
  {
    id: 3,
    empleado: "Maria Angela Quispe Perez",
    codigo: "3 - Codigo",
    estado: "Aprobado",
    tipo: "Cita medica",
    casos: 1,
    fechas: "2025-04-01 - 2025-12-31 subido",
    casoDetalle: "Viaje imprevisto por temas de salud familiar",
    documento: "Vuelos.pdf",
    dept: "Depto. Ventas"
  },
  {
    id: 4,
    empleado: "José Carlos Mariátegui",
    codigo: "4 - Codigo",
    estado: "Aprobado",
    tipo: "Cita medica",
    casos: 1,
    fechas: "2025-04-01 - 2025-12-31 subido",
    casoDetalle: "Tuvo una cita medica el día laboral.",
    documento: "Doc_Adicional.pdf",
    dept: "Depto. Operaciones"
  },
  {
    id: 5,
    empleado: "I.E. José Carlos Mariátegui",
    codigo: "5 - Codigo",
    estado: "Desaprobado",
    tipo: "Cita medica",
    casos: 1,
    fechas: "2025-04-01 - 2025-12-31 subido",
    casoDetalle: "Viaje imprevisto",
    documento: "Ninguno.pdf",
    dept: "Depto. Administración"
  }
];

export default function JustificacionesPage() {
  const [justificaciones, setJustificaciones] = useState(mockJustificaciones);
  const [isAprobarModalOpen, setIsAprobarModalOpen] = useState(false);
  const [isDesaprobarModalOpen, setIsDesaprobarModalOpen] = useState(false);
  const [selectedJustificacion, setSelectedJustificacion] = useState<any>(null);
  const [comentarioAprobar, setComentarioAprobar] = useState("");
  const [motivoRechazo, setMotivoRechazo] = useState("");

  const handleOpenAprobar = (j: any) => {
    setSelectedJustificacion(j);
    setComentarioAprobar("");
    setIsAprobarModalOpen(true);
  };

  const handleOpenDesaprobar = (j: any) => {
    setSelectedJustificacion(j);
    setMotivoRechazo("");
    setIsDesaprobarModalOpen(true);
  };

  const handleConfirmAprobar = () => {
    if (selectedJustificacion) {
      setJustificaciones(justificaciones.map(j => 
        j.id === selectedJustificacion.id ? { ...j, estado: "Aprobado" } : j
      ));
    }
    setIsAprobarModalOpen(false);
  };

  const handleConfirmDesaprobar = () => {
    if (selectedJustificacion) {
      setJustificaciones(justificaciones.map(j => 
        j.id === selectedJustificacion.id ? { ...j, estado: "Desaprobado" } : j
      ));
    }
    setIsDesaprobarModalOpen(false);
  };

  const getBadgeColor = (estado: string) => {
    switch (estado) {
      case "Pendiente": return "bg-amber-100 text-amber-700 hover:bg-amber-100";
      case "Aprobado": return "bg-green-100 text-green-700 hover:bg-green-100";
      case "Desaprobado": return "bg-red-100 text-red-700 hover:bg-red-100";
      default: return "bg-gray-100 text-gray-700 hover:bg-gray-100";
    }
  };

  return (
    <div className="flex flex-col gap-6 relative z-10 w-full min-h-screen">
      
      {/* Background Image Container */}
      <div className="absolute inset-0 -z-10 w-full h-full rounded-2xl overflow-hidden opacity-90">
         <img 
            src="/images/fondo-edificios.jpg" 
            alt="Fondo" 
            className="w-full h-full object-cover"
            onError={(e) => {
              // Fallback si la imagen no existe
              e.currentTarget.style.display = "none";
              e.currentTarget.parentElement!.style.backgroundColor = "#e2e8f0";
            }}
         />
         <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px]"></div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white/70 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50">
        <div className="flex items-center gap-4">
          <div className="bg-[#0061bd] p-3 rounded-xl text-white">
            <Users size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#0061bd] tracking-tight">GESTIÓN DE JUSTIFICACIONES</h1>
            <p className="text-gray-600 font-medium">Bienvenido, Keneth David</p>
          </div>
        </div>
        <div className="mt-4 md:mt-0 text-right">
          <h2 className="text-3xl font-black text-[#0061bd]">8:45 AM</h2>
          <p className="text-sm text-gray-600 font-medium">20 de febrero del 2026</p>
        </div>
      </div>

      <div className="flex flex-col gap-6 p-2">
        <h2 className="text-4xl font-black text-[#0061bd] text-center drop-shadow-sm">
          Justificaciones Pendientes de Aprobación
        </h2>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {justificaciones.map((j) => (
            <Card key={j.id} className="shadow-lg border-none bg-white/95 backdrop-blur-sm rounded-xl overflow-hidden flex flex-col">
              <CardContent className="p-6 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-50 text-blue-500 rounded-lg shrink-0">
                      <FileText size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">{j.empleado}</h3>
                      <p className="text-sm text-gray-500">{j.codigo}</p>
                    </div>
                  </div>
                  <Badge className={`px-4 py-1 text-sm font-bold border-none ${getBadgeColor(j.estado)}`}>
                    {j.estado}
                  </Badge>
                </div>

                <div className="mt-2 space-y-4 flex-1">
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Cita medica</p>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                      <Users size={14} />
                      <span>{j.casos} Caso</span>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar size={14} />
                      <span>{j.fechas}</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-700">
                      <span className="text-xs text-gray-400">Caso:</span>
                      <span className={`font-semibold text-xs ${j.estado === "Desaprobado" ? "text-green-600" : "text-green-600"}`}>
                        {j.casoDetalle}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <Button variant="outline" size="sm" className="text-xs font-semibold border-gray-300">
                    Ver Documento
                  </Button>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-xs hover:bg-gray-50 border-gray-300"
                      onClick={() => handleOpenAprobar(j)}
                    >
                      Aprobar
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-xs hover:bg-gray-50 border-gray-300"
                      onClick={() => handleOpenDesaprobar(j)}
                    >
                      Desaprobar
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500">
                      <Download size={16} />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500">
                      <Edit size={16} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Modal Aprobar */}
      <Dialog open={isAprobarModalOpen} onOpenChange={setIsAprobarModalOpen}>
        <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-white rounded-2xl">
          <DialogHeader className="p-6 pb-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold text-gray-800">Aprobar Justificación</DialogTitle>
            </div>
            <DialogDescription className="sr-only">
              Formulario para aprobar justificación.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-6 space-y-6">
            {selectedJustificacion && (
              <>
                <div className="bg-slate-50 p-4 rounded-xl flex items-center gap-4">
                  <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                    <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${selectedJustificacion.empleado}`} />
                    <AvatarFallback>JP</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-bold text-gray-900 text-lg leading-tight">{selectedJustificacion.empleado}</h4>
                    <p className="text-sm text-gray-500">ID: {selectedJustificacion.codigo.split(' ')[0]} • {selectedJustificacion.dept}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase mb-1">TIPO DE JUSTIFICACIÓN</p>
                    <div className="flex items-center gap-2 text-blue-600 font-medium text-sm">
                      <Briefcase size={16} />
                      <span>{selectedJustificacion.tipo}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase mb-1">FECHA SOLICITADA</p>
                    <div className="flex items-center gap-2 text-blue-600 font-medium text-sm">
                      <Calendar size={16} />
                      <span>12/10/2023</span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-2">MOTIVO / DESCRIPCIÓN</p>
                  <p className="text-sm text-gray-600 italic border-l-4 border-blue-200 pl-3 py-1">
                    "{selectedJustificacion.casoDetalle}"
                  </p>
                </div>

                <div>
                  <a href="#" className="inline-flex items-center gap-2 text-blue-600 font-medium text-sm hover:underline bg-blue-50 px-3 py-2 rounded-lg">
                    <Paperclip size={16} />
                    {selectedJustificacion.documento}
                  </a>
                </div>

                <div>
                  <Label htmlFor="comentario" className="text-sm font-semibold text-gray-700">Comentario del supervisor <span className="text-gray-400 font-normal">(Opcional)</span></Label>
                  <textarea
                    id="comentario"
                    className="w-full mt-2 min-h-[100px] p-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none text-sm"
                    placeholder="Escribe un comentario o nota adicional..."
                    value={comentarioAprobar}
                    onChange={(e) => setComentarioAprobar(e.target.value)}
                  />
                </div>
              </>
            )}
          </div>

          <DialogFooter className="p-6 pt-0 bg-gray-50 flex justify-end gap-3 rounded-b-2xl border-t border-gray-100 mt-4">
            <Button variant="ghost" className="rounded-lg font-semibold text-gray-600" onClick={() => setIsAprobarModalOpen(false)}>
              Cancelar
            </Button>
            <Button className="rounded-lg font-bold bg-[#00a65a] hover:bg-[#008d4c] text-white px-6" onClick={handleConfirmAprobar}>
              <div className="flex items-center gap-2">
                <div className="bg-white/20 p-0.5 rounded-full">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                Confirmar aprobación
              </div>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Desaprobar */}
      <Dialog open={isDesaprobarModalOpen} onOpenChange={setIsDesaprobarModalOpen}>
        <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-white rounded-2xl border-red-100 shadow-xl shadow-red-900/5">
          <DialogHeader className="p-6 pb-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold text-red-600 flex items-center gap-2">
                <div className="bg-red-100 p-1.5 rounded-full">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
                </div>
                Desaprobar Justificación
              </DialogTitle>
            </div>
            <DialogDescription className="sr-only">
              Formulario para desaprobar justificación.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-6 space-y-6">
            {selectedJustificacion && (
              <>
                <div className="bg-red-50/50 p-5 rounded-xl grid grid-cols-2 gap-4 border border-red-50">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">EMPLEADO</p>
                    <p className="font-bold text-gray-900 text-sm">{selectedJustificacion.empleado}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">TIPO</p>
                    <p className="font-semibold text-gray-800 text-sm">{selectedJustificacion.tipo}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">FECHAS</p>
                    <p className="font-semibold text-gray-800 text-sm">10 Oct 2023 - 12 Oct 2023</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">DOCUMENTO</p>
                    <a href="#" className="inline-flex items-center gap-1 text-blue-600 font-semibold text-sm hover:underline">
                      <Paperclip size={14} />
                      {selectedJustificacion.documento}
                    </a>
                  </div>
                </div>

                <div>
                  <Label htmlFor="motivoRechazo" className="text-sm font-bold text-red-700">Motivo de rechazo *</Label>
                  <textarea
                    id="motivoRechazo"
                    className="w-full mt-2 min-h-[120px] p-4 rounded-xl border border-red-200 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 outline-none resize-none text-sm placeholder:text-gray-400"
                    placeholder="Explique detalladamente la razón por la cual no se acepta esta justificación..."
                    value={motivoRechazo}
                    onChange={(e) => setMotivoRechazo(e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-2 font-medium">Este comentario será enviado por correo electrónico al empleado.</p>
                </div>
              </>
            )}
          </div>

          <DialogFooter className="p-6 pt-0 bg-gray-50 flex justify-end gap-3 rounded-b-2xl border-t border-gray-100 mt-4">
            <Button variant="ghost" className="rounded-lg font-semibold text-gray-600 hover:bg-gray-200" onClick={() => setIsDesaprobarModalOpen(false)}>
              Cancelar
            </Button>
            <Button 
              className="rounded-lg font-bold bg-[#dd4b39] hover:bg-[#c9302c] text-white px-6 shadow-sm shadow-red-500/20 disabled:opacity-50" 
              onClick={handleConfirmDesaprobar}
              disabled={!motivoRechazo.trim()}
            >
              Confirmar rechazo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
