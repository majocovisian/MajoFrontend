"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Users, Eye, Edit, Trash2, CheckCircle2,
  AlertCircle, Users2, Filter, Search, X,
  Briefcase, UserCheck, Shield, AlertTriangle,
  GitMerge, Undo2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const CAMPANIAS = ["Vodafone", "Slamin", "Común"];

const tableDataBySupervisor: Record<string, any[]> = {
  "Keneth": [
    { id: 1, codigo: "MC-001", name: "AARON SANCHEZ PINEDA", status: "asignar", puesto: "Asesor", campania: "Vodafone", supervisor: "Keneth" },
    { id: 2, codigo: "MC-002", name: "ANDRE FABRIZZIO LLERENA DELGADO", status: "otro_equipo", puesto: "Vendedor", campania: "Slamin", supervisor: "Keneth" },
    { id: 3, codigo: "MC-003", name: "ANDREINA ALESSANDRA RIVADENEYRA QUISPE", status: "designar", puesto: "Cerrador", campania: "Común", supervisor: "Keneth" },
    { id: 4, codigo: "MC-004", name: "ARIANA VALENTINA HUACCHA MELGAREJO", status: "asignar", puesto: "Soporte", campania: "Vodafone", supervisor: "Keneth" },
  ],
  "Luis": [
    { id: 5, codigo: "MC-005", name: "CARMEN LILIANA BARRERA QUINTERO", status: "asignar", puesto: "Fidelización", campania: "Slamin", supervisor: "Luis" },
    { id: 6, codigo: "MC-006", name: "JUAN PÉREZ GARCÍA", status: "otro_equipo", puesto: "Asesor", campania: "Vodafone", supervisor: "Luis" },
    { id: 7, codigo: "MC-007", name: "MARÍA GONZÁLEZ LÓPEZ", status: "designar", puesto: "Vendedor", campania: "Común", supervisor: "Luis" },
    { id: 8, codigo: "MC-008", name: "ROBERTO CARLOS MENDOZA RÍOS", status: "asignar", puesto: "Cerrador", campania: "Slamin", supervisor: "Luis" },
  ],
  "Carlos": [
    { id: 9, codigo: "MC-009", name: "CARLOS RUIZ ZAFÓN", status: "asignar", puesto: "Cerrador", campania: "Slamin", supervisor: "Carlos" },
    { id: 10, codigo: "MC-010", name: "DIANA PATRICIA FLORES VEGA", status: "otro_equipo", puesto: "Asesor", campania: "Vodafone", supervisor: "Carlos" },
    { id: 11, codigo: "MC-011", name: "FERNANDO JOSÉ CASTILLO LUNA", status: "designar", puesto: "Vendedor", campania: "Común", supervisor: "Carlos" },
    { id: 12, codigo: "MC-012", name: "GABRIELA TORRES MEDINA", status: "asignar", puesto: "Soporte", campania: "Slamin", supervisor: "Carlos" },
  ]
};

const mockSupervisores = Object.keys(tableDataBySupervisor);

// Modal Ver
function ViewModal({ emp, onClose }: { emp: any; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Encabezado */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 rounded-lg">
              <Users className="w-4 h-4 text-[#0061bd]" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Información del empleado</h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6 space-y-5">
          {/* Datos del perfil */}
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
            <div className="h-14 w-14 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 font-black text-lg flex-shrink-0">
              {emp.name.substring(0, 2)}
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Detalles del Perfil</p>
              <p className="font-black text-slate-800 text-sm leading-tight">{emp.name}</p>
              <div className="flex items-center gap-1 mt-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                <span className="text-[10px] font-semibold text-green-600">Activo</span>
              </div>
            </div>
          </div>

          {/* Puesto */}
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-50 rounded-lg mt-0.5">
              <Briefcase className="w-4 h-4 text-[#0061bd]" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Cargo</p>
              <p className="text-sm font-semibold text-slate-800">{emp.puesto}</p>
            </div>
          </div>

          {/* Campaña asignada */}
          <div className="flex items-start gap-3">
            <div className="p-2 bg-purple-50 rounded-lg mt-0.5">
              <Shield className="w-4 h-4 text-purple-500" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Campaña</p>
              <p className="text-sm font-semibold text-slate-800">{emp.campania}</p>
            </div>
          </div>

          {/* Supervisor asignado */}
          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-50 rounded-lg mt-0.5">
              <UserCheck className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Supervisor Asignado</p>
              <p className="text-sm font-semibold text-slate-800">{emp.supervisor}</p>
            </div>
          </div>

          {/* Equipo asignado */}
          <div className="flex items-start gap-3">
            <div className="p-2 bg-orange-50 rounded-lg mt-0.5">
              <Users className="w-4 h-4 text-orange-500" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Equipo Asignado</p>
              <p className="text-sm font-semibold text-slate-800">{emp.equipo || "Sin equipo asignado"}</p>
            </div>
          </div>
        </div>

        <div className="px-6 pb-6">
          <Button onClick={onClose} className="w-full bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-xl h-10">
            Cerrar
          </Button>
        </div>
      </div>
    </div>
  );
}

// Modal Editar
function EditModal({ emp, onClose, onSave }: { emp: any; onClose: () => void; onSave: (data: any) => void }) {
  const [form, setForm] = React.useState({
    name: emp.name,
    puesto: emp.puesto,
    campania: emp.campania,
  });

  const set = (field: string, val: string) => setForm(p => ({ ...p, [field]: val }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-amber-50 rounded-lg">
              <Edit className="w-4 h-4 text-amber-500" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Editar empleado</h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Nombre completo */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-600">Nombre Completo</Label>
            <Input value={form.name} onChange={e => set("name", e.target.value)} className="h-10 rounded-xl border-slate-200 text-sm" />
          </div>

          {/* Puesto y campaña */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-600">Puesto</Label>
              <Input value={form.puesto} onChange={e => set("puesto", e.target.value)} className="h-10 rounded-xl border-slate-200 text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-600">Campaña</Label>
              <Select value={form.campania} onValueChange={val => set("campania", val)}>
                <SelectTrigger className="h-10 rounded-xl border-slate-200 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CAMPANIAS.map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 pb-6">
          <button onClick={onClose} className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">Cancelar</button>
          <Button onClick={() => onSave(form)} className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-xl h-10 px-6 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Guardar cambios
          </Button>
        </div>
      </div>
    </div>
  );
}

// Modal Eliminar
function DeleteModal({ emp, onClose, onConfirm }: { emp: any; onClose: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 flex flex-col items-center text-center space-y-4">
          <div className="p-4 bg-red-50 rounded-full">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-800 mb-1">¿Eliminar empleado?</h2>
            <p className="text-sm text-slate-500">Esta acción no se puede deshacer. Se eliminará el registro de:</p>
            <p className="text-sm font-bold text-slate-800 mt-2 bg-slate-50 rounded-xl px-4 py-2">{emp.name}</p>
          </div>
          <div className="flex gap-3 w-full pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1 h-10 rounded-xl font-bold border-slate-200">Cancelar</Button>
            <Button onClick={onConfirm} className="flex-1 h-10 rounded-xl font-bold bg-red-500 hover:bg-red-600 text-white">Eliminar</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Modal Cambiar Supervisor 
function TeamModal({ emp, onClose, onSave }: { emp: any; onClose: () => void; onSave: (data: { supervisor: string }) => void }) {
  const [selectedSupervisor, setSelectedSupervisor] = React.useState<string>(emp.supervisor || "");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-50">
              <Users2 className="w-4 h-4 text-[#0061bd]" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Cambiar Supervisor</h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
            <div className="h-14 w-14 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 font-black text-lg flex-shrink-0">
              {emp.name.substring(0, 2)}
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Empleado · {emp.codigo}</p>
              <p className="font-black text-slate-800 text-sm leading-tight">{emp.name}</p>
              <p className="text-[10px] font-semibold text-slate-500 mt-0.5">{emp.puesto} · {emp.campania}</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-blue-50/50 rounded-xl border border-blue-100">
            <div className="p-1.5 bg-blue-100 rounded-lg mt-0.5">
              <UserCheck className="w-3.5 h-3.5 text-[#0061bd]" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Supervisor Actual</p>
              <p className="text-sm font-bold text-[#0061bd]">{emp.supervisor}</p>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-600">Nuevo Supervisor</Label>
            <Select value={selectedSupervisor} onValueChange={setSelectedSupervisor}>
              <SelectTrigger className="h-11 rounded-xl border-slate-200 text-sm">
                <SelectValue placeholder="Selecciona supervisor..." />
              </SelectTrigger>
              <SelectContent>
                {mockSupervisores.filter(s => s !== emp.supervisor).map(s => (
                  <SelectItem key={s} value={s} className="text-sm font-semibold">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 px-6 pb-6">
          <button onClick={onClose} className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">Cancelar</button>
          <Button
            disabled={!selectedSupervisor || selectedSupervisor === emp.supervisor}
            onClick={() => onSave({ supervisor: selectedSupervisor })}
            className="bg-[#2563eb] hover:bg-[#1d4ed8] font-bold rounded-xl h-10 px-6 flex items-center gap-2 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="w-4 h-4" /> Cambiar Supervisor
          </Button>
        </div>
      </div>
    </div>
  );
}

// Modal Unir Equipos
function MergeModal({ data, onClose, onMerge }: { data: Record<string, any[]>; onClose: () => void; onMerge: (from: string, to: string, empIds: number[]) => void }) {
  const supervisores = Object.keys(data);
  const [supTo, setSupTo] = React.useState<string>("");
  // IDs seleccionados por supervisor
  const [selectedBySuper, setSelectedBySuper] = React.useState<Record<string, number[]>>({});

  const toggleId = (supervisor: string, id: number) => {
    setSelectedBySuper(prev => {
      const current = prev[supervisor] || [];
      const updated = current.includes(id) ? current.filter(x => x !== id) : [...current, id];
      return { ...prev, [supervisor]: updated };
    });
  };

  const toggleAll = (supervisor: string) => {
    const emps = data[supervisor] || [];
    const current = selectedBySuper[supervisor] || [];
    const allSelected = emps.length > 0 && emps.every(e => current.includes(e.id));
    setSelectedBySuper(prev => ({
      ...prev,
      [supervisor]: allSelected ? [] : emps.map(e => e.id)
    }));
  };

  const totalSelected = Object.entries(selectedBySuper)
    .filter(([sup]) => sup !== supTo)
    .reduce((sum, [, ids]) => sum + ids.length, 0);

  const handleMerge = () => {
    if (!supTo || totalSelected === 0) return;
    Object.entries(selectedBySuper).forEach(([sup, ids]) => {
      if (sup !== supTo && ids.length > 0) {
        onMerge(sup, supTo, ids);
      }
    });
  };

  const supColors: Record<number, { bg: string; border: string; text: string; badge: string; check: string }> = {
    0: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-800', check: 'accent-blue-600' },
    1: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-800', check: 'accent-emerald-600' },
    2: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', badge: 'bg-orange-100 text-orange-800', check: 'accent-orange-600' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        {/* Encabezado del modal */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-purple-50">
              <GitMerge className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">Unir Equipos</h2>
              <p className="text-[10px] text-slate-400 font-semibold">Selecciona empleados de cualquier supervisor y transfiérelos</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {supervisores.map((sup, idx) => {
            const emps = data[sup] || [];
            const selected = selectedBySuper[sup] || [];
            const colors = supColors[idx % 3];
            const isDestination = sup === supTo;

            return (
              <div key={sup} className={`rounded-2xl border-2 transition-all duration-300 overflow-hidden ${isDestination
                ? 'border-purple-400 bg-purple-50/50 ring-2 ring-purple-200'
                : `${colors.border} ${colors.bg}`
                }`}>

                <div className={`flex items-center justify-between px-4 py-3 ${isDestination ? 'bg-purple-100/60' : ''}`}>
                  <div className="flex items-center gap-3">
                    <div className={`h-9 w-9 rounded-lg flex items-center justify-center font-black text-sm ${isDestination ? 'bg-purple-200 text-purple-800' : colors.badge
                      }`}>
                      {sup.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className={`text-sm font-black uppercase tracking-wider ${isDestination ? 'text-purple-800' : colors.text}`}>
                        {sup}
                        {isDestination && <span className="ml-2 text-[9px] font-bold bg-purple-200 text-purple-700 px-2 py-0.5 rounded-full normal-case">← Destino</span>}
                      </p>
                      <p className="text-[10px] text-slate-400 font-semibold">{emps.length} empleado(s)</p>
                    </div>
                  </div>
                  {!isDestination && emps.length > 0 && (
                    <button
                      onClick={() => toggleAll(sup)}
                      className="text-[10px] font-bold text-slate-500 hover:text-slate-800 transition-colors px-2 py-1 rounded-lg hover:bg-white/60"
                    >
                      {emps.every(e => selected.includes(e.id)) ? 'Deseleccionar' : 'Seleccionar todos'}
                    </button>
                  )}
                </div>

                {/* Lista de empleados */}
                {emps.length > 0 ? (
                  <div className="border-t border-slate-200/60">
                    {emps.map(emp => (
                      <label
                        key={emp.id}
                        className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-all border-b border-slate-100/60 last:border-b-0 ${isDestination
                          ? 'opacity-50 cursor-default bg-purple-50/30'
                          : selected.includes(emp.id)
                            ? 'bg-white/80 shadow-sm'
                            : 'hover:bg-white/50'
                          }`}
                      >
                        {!isDestination && (
                          <input
                            type="checkbox"
                            checked={selected.includes(emp.id)}
                            onChange={() => toggleId(sup, emp.id)}
                            className={`w-4 h-4 rounded ${colors.check}`}
                          />
                        )}
                        {isDestination && <div className="w-4 h-4 flex items-center justify-center"><Users2 className="w-3.5 h-3.5 text-purple-400" /></div>}
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-black text-slate-700 uppercase tracking-wider truncate">{emp.name}</p>
                          <p className="text-[10px] text-slate-400 font-semibold">{emp.codigo} · {emp.puesto}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-3 border-t border-slate-200/60">
                    <p className="text-[11px] text-slate-400 italic">Sin empleados asignados</p>
                  </div>
                )}
              </div>
            );
          })}

          {/* Destino */}
          <div className="space-y-1.5 pt-2">
            <Label className="text-xs font-bold text-slate-600">Supervisor Destino (unir hacia)</Label>
            <Select value={supTo} onValueChange={(val) => {
              setSupTo(val);

              setSelectedBySuper(prev => ({ ...prev, [val]: [] }));
            }}>
              <SelectTrigger className="h-11 rounded-xl border-purple-200 text-sm bg-purple-50/50 focus:ring-purple-300">
                <SelectValue placeholder="Selecciona supervisor destino..." />
              </SelectTrigger>
              <SelectContent>
                {supervisores.map(s => (
                  <SelectItem key={s} value={s} className="text-sm font-semibold">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>


          {totalSelected > 0 && supTo && (
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 animate-in fade-in duration-200">
              <p className="text-[11px] font-bold text-purple-700">
                <span className="text-lg font-black">{totalSelected}</span> empleado(s) serán transferidos a <span className="font-black">{supTo}</span>
              </p>
            </div>
          )}
        </div>

        {/* Pie del modal */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 flex-shrink-0 bg-slate-50/50">
          <button onClick={onClose} className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">Cancelar</button>
          <Button
            disabled={!supTo || totalSelected === 0}
            onClick={handleMerge}
            className="bg-purple-600 hover:bg-purple-700 font-bold rounded-xl h-10 px-6 flex items-center gap-2 text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-200"
          >
            <GitMerge className="w-4 h-4" /> Unir {totalSelected > 0 ? `(${totalSelected})` : ''} Empleados
          </Button>
        </div>
      </div>
    </div>
  );
}

// Componente principal
export function AdminEquipos() {
  const [data, setData] = React.useState(tableDataBySupervisor);
  const [selectedSupervisor, setSelectedSupervisor] = React.useState<string>("");
  const [statusFilter, setStatusFilter] = React.useState<string>("todos");
  const [searchTerm, setSearchTerm] = React.useState<string>("");

  const [viewEmp, setViewEmp] = React.useState<any>(null);
  const [editEmp, setEditEmp] = React.useState<any>(null);
  const [deleteEmp, setDeleteEmp] = React.useState<any>(null);
  const [teamEmp, setTeamEmp] = React.useState<any>(null);
  const [showMergeModal, setShowMergeModal] = React.useState(false);
  const [mergeHistory, setMergeHistory] = React.useState<Array<{ from: string; to: string; empIds: number[]; empNames: string[] }>>([]);

  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true });
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const filteredData = React.useMemo(() => {
    let rows: any[] = [];
    if (selectedSupervisor === 'todos_supervisores') {
      rows = Object.values(data).flat();
    } else if (selectedSupervisor) {
      rows = data[selectedSupervisor] || [];
    }
    if (statusFilter === "asignados") rows = rows.filter(e => e.status === "asignar" || e.status === "otro_equipo");
    else if (statusFilter === "no_asignados") rows = rows.filter(e => e.status === "designar");
    if (searchTerm) rows = rows.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase()));
    return rows;
  }, [selectedSupervisor, statusFilter, searchTerm, data]);

  const handleSave = (updated: any) => {
    setData(prev => {
      const copy = { ...prev };
      copy[selectedSupervisor] = copy[selectedSupervisor].map(e =>
        e.id === editEmp.id ? { ...e, ...updated } : e
      );
      return copy;
    });
    setEditEmp(null);
  };

  const handleDelete = () => {
    setData(prev => {
      const copy = { ...prev };
      copy[selectedSupervisor] = copy[selectedSupervisor].filter(e => e.id !== deleteEmp.id);
      return copy;
    });
    setDeleteEmp(null);
  };

  const handleMerge = (from: string, to: string, empIds: number[]) => {
    const empNames = (data[from] || []).filter(e => empIds.includes(e.id)).map(e => e.name);
    setData(prev => {
      const copy: Record<string, any[]> = {};
      for (const key in prev) copy[key] = [...prev[key]];
      const empsToMove = copy[from].filter(e => empIds.includes(e.id));
      copy[from] = copy[from].filter(e => !empIds.includes(e.id));
      copy[to] = [...copy[to], ...empsToMove.map(e => ({ ...e, supervisor: to }))];
      return copy;
    });
    setMergeHistory(prev => [...prev, { from, to, empIds, empNames }]);
    setShowMergeModal(false);
  };

  const handleUndoMerge = (index?: number) => {
    const idx = index !== undefined ? index : mergeHistory.length - 1;
    const entry = mergeHistory[idx];
    if (!entry) return;
    setData(prev => {
      const copy: Record<string, any[]> = {};
      for (const key in prev) copy[key] = [...prev[key]];
      const empsToReturn = copy[entry.to].filter(e => entry.empIds.includes(e.id));
      copy[entry.to] = copy[entry.to].filter(e => !entry.empIds.includes(e.id));
      copy[entry.from] = [...copy[entry.from], ...empsToReturn.map(e => ({ ...e, supervisor: entry.from }))];
      return copy;
    });
    setMergeHistory(prev => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="relative min-h-screen w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">

      {/* Modales */}
      {viewEmp && <ViewModal emp={viewEmp} onClose={() => setViewEmp(null)} />}
      {editEmp && <EditModal emp={editEmp} onClose={() => setEditEmp(null)} onSave={handleSave} />}
      {deleteEmp && <DeleteModal emp={deleteEmp} onClose={() => setDeleteEmp(null)} onConfirm={handleDelete} />}
      {teamEmp && <TeamModal emp={teamEmp} onClose={() => setTeamEmp(null)} onSave={(teamData) => {
        const newSup = teamData.supervisor;
        setData(prev => {
          const copy: Record<string, any[]> = {};
          for (const key in prev) copy[key] = [...prev[key]];

          const emp = copy[selectedSupervisor].find(e => e.id === teamEmp.id);
          if (!emp) return prev;
          copy[selectedSupervisor] = copy[selectedSupervisor].filter(e => e.id !== teamEmp.id);

          copy[newSup] = [...(copy[newSup] || []), { ...emp, supervisor: newSup }];
          return copy;
        });
        setTeamEmp(null);
      }} />}
      {showMergeModal && <MergeModal data={data} onClose={() => setShowMergeModal(false)} onMerge={handleMerge} />}

      {/* HEADER */}
      <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Gestión de Equipos
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Asignación de equipos — <span className="font-black text-[#0061bd]">Keneth David</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
        </div>
      </header>

      {/* CARD */}
      <Card className="bg-white/85 backdrop-blur-xl border border-white/30 shadow-2xl rounded-2xl overflow-hidden">
        <CardContent className="p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Asignar Equipos por Supervisor</h2>
            <div className="flex items-center gap-3">
              {mergeHistory.length > 0 && (
                <Button
                  onClick={() => handleUndoMerge()}
                  className="h-9 text-[11px] font-black rounded-xl px-4 bg-amber-500 hover:bg-amber-600 text-white shadow-md transition-all hover:scale-105 flex items-center gap-2 uppercase tracking-tight"
                >
                  <Undo2 className="w-3.5 h-3.5" /> Deshacer ({mergeHistory.length})
                </Button>
              )}
              {selectedSupervisor && (
                <Button
                  onClick={() => setShowMergeModal(true)}
                  className="h-9 text-[11px] font-black rounded-xl px-5 bg-purple-600 hover:bg-purple-700 text-white shadow-md transition-all hover:scale-105 flex items-center gap-2 uppercase tracking-tight animate-in slide-in-from-right-4 duration-300"
                >
                  <GitMerge className="w-3.5 h-3.5" /> Unir Equipos
                </Button>
              )}
            </div>
          </div>

          <div className="max-w-6xl mx-auto space-y-8 relative z-10">
            {/* Historial */}
            {mergeHistory.length > 0 && (
              <div className="space-y-3 animate-in slide-in-from-top-4 duration-300">
                <div className="flex items-center gap-2 mb-1">
                  <GitMerge className="w-4 h-4 text-purple-600" />
                  <p className="text-xs font-black text-purple-800 uppercase tracking-wider">Historial de uniones ({mergeHistory.length})</p>
                </div>
                {mergeHistory.map((entry, idx) => (
                  <div key={idx} className="bg-purple-50 border border-purple-200 rounded-2xl p-4 transition-all hover:shadow-md">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-purple-200 text-purple-800 font-black text-xs flex-shrink-0">
                          #{idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-black text-purple-700 bg-purple-100 px-2 py-0.5 rounded-md">{entry.from}</span>
                            <span className="text-[11px] text-purple-400 font-bold">→</span>
                            <span className="text-[11px] font-black text-purple-700 bg-purple-100 px-2 py-0.5 rounded-md">{entry.to}</span>
                          </div>
                          <p className="text-[10px] text-purple-500 font-semibold mt-1 truncate">
                            {entry.empNames.join(', ')}
                          </p>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleUndoMerge(idx)}
                        variant="outline"
                        className="h-8 text-[10px] font-black rounded-lg px-3 border-purple-300 text-purple-700 hover:bg-purple-100 hover:border-purple-400 flex items-center gap-1.5 uppercase tracking-tight flex-shrink-0 transition-all hover:scale-105"
                      >
                        <Undo2 className="w-3 h-3" /> Deshacer
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Filtros */}
            <div className="bg-gray-50 rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row items-end gap-6">
              <div className={`space-y-2 transition-all duration-500 ${selectedSupervisor ? 'w-full md:w-1/3' : 'w-full md:w-2/3 mx-auto'}`}>
                <Label className="font-bold text-slate-800 ml-1">Supervisor</Label>
                <Select value={selectedSupervisor} onValueChange={val => { setSelectedSupervisor(val); setSearchTerm(""); }}>
                  <SelectTrigger className="w-full bg-white border-slate-300 h-11 rounded-xl shadow-sm">
                    <SelectValue placeholder="Selecciona Supervisor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos_supervisores" className="uppercase font-bold text-[10px]">Ver Todos</SelectItem>
                    {mockSupervisores.map((sup, idx) => (
                      <SelectItem key={idx} value={sup} className="uppercase font-bold text-[10px]">{sup}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedSupervisor && (
                <>
                  <div className="w-full md:w-1/3 space-y-2 animate-in slide-in-from-left-4 duration-300">
                    <Label className="font-bold text-slate-800 ml-1">Filtrar Estado</Label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-full bg-white border-slate-300 h-11 rounded-xl shadow-sm">
                        <div className="flex items-center gap-2">
                          <Filter className="w-4 h-4 text-[#0061bd]" />
                          <SelectValue placeholder="Estado" />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todos">Todos los empleados</SelectItem>
                        <SelectItem value="asignados">Asignados</SelectItem>
                        <SelectItem value="no_asignados">No Asignados</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="w-full md:w-1/3 space-y-2 animate-in slide-in-from-left-8 duration-500">
                    <Label className="font-bold text-slate-800 ml-1">Buscar empleado</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Nombre del empleado..."
                        className="w-full pl-10 pr-4 bg-white border border-slate-300 h-11 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Tabla */}
            {selectedSupervisor ? (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-500">
                <Table>
                  <TableHeader className="bg-[#104886]">
                    <TableRow className="hover:bg-transparent border-none">
                      <TableHead className="text-white font-bold w-20 text-center uppercase text-[10px]">N°</TableHead>
                      <TableHead className="text-white font-bold uppercase text-[10px]">EMPLEADO</TableHead>
                      {selectedSupervisor === 'todos_supervisores' && (
                        <TableHead className="text-white font-bold uppercase text-[10px]">SUPERVISOR</TableHead>
                      )}
                      <TableHead className="text-white font-bold text-right px-8 uppercase text-[10px]">ACCIONES</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.length > 0 ? (
                      filteredData.map(row => (
                        <TableRow key={row.id} className={`border-b border-slate-100 transition-colors ${row.highlight ? 'bg-red-50/60 hover:bg-red-50' : 'hover:bg-slate-50'}`}>
                          <TableCell className="text-center font-medium text-slate-400">#{row.id}</TableCell>
                          <TableCell className="font-black text-slate-700 text-[11px] uppercase tracking-wider">{row.name}</TableCell>
                          {selectedSupervisor === 'todos_supervisores' && (
                            <TableCell>
                              <Badge className="bg-blue-50 text-blue-700 border-none font-bold text-[10px] rounded-full px-3 py-0.5 shadow-none">
                                {row.supervisor}
                              </Badge>
                            </TableCell>
                          )}
                          <TableCell className="py-4 px-8">
                            <div className="flex items-center justify-end gap-6">
                              {/* Estado */}
                              <div className="flex justify-center min-w-[140px]">
                                {row.status === 'asignar' && (
                                  <Badge className="bg-[#bbf7d0] text-[#166534] px-3 py-1 rounded-full font-black border-none shadow-sm text-[9px] uppercase">
                                    <CheckCircle2 size={12} className="mr-1.5" /> Asignar
                                  </Badge>
                                )}
                                {row.status === 'otro_equipo' && (
                                  <Badge className="bg-[#dbeafe] text-[#1e40af] px-3 py-1 rounded-full font-black border-none shadow-sm text-[9px] uppercase">
                                    <Users2 size={12} className="mr-1.5" /> Otro equipo
                                  </Badge>
                                )}
                                {row.status === 'designar' && (
                                  <Badge className="bg-[#fef08a] text-[#854d0e] px-3 py-1 rounded-full font-black border-none shadow-sm text-[9px] uppercase">
                                    <AlertCircle size={12} className="mr-1.5" /> Designar
                                  </Badge>
                                )}
                              </div>

                              {/* Acciones */}
                              <div className="flex items-center gap-2 border-l pl-4 border-slate-200">
                                <Button variant="ghost" size="icon" onClick={() => setViewEmp(row)} className="h-8 w-8 text-blue-500 hover:bg-blue-100 rounded-full transition-colors">
                                  <Eye size={18} />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => setEditEmp(row)} className="h-8 w-8 text-amber-500 hover:bg-amber-100 rounded-full transition-colors">
                                  <Edit size={18} />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => setDeleteEmp(row)} className="h-8 w-8 text-red-500 hover:bg-red-100 rounded-full transition-colors">
                                  <Trash2 size={18} />
                                </Button>
                              </div>

                              {/* Cambiar equipo */}
                              <div className="min-w-[140px] flex justify-end">
                                <Button
                                  onClick={() => setTeamEmp(row)}
                                  className={`h-8 text-[10px] font-black rounded-lg px-4 shadow-md transition-all hover:scale-105 uppercase tracking-tighter text-white ${row.status === 'designar'
                                    ? 'bg-green-600 hover:bg-green-700'
                                    : 'bg-[#2563eb] hover:bg-[#1d4ed8]'
                                    }`}
                                >
                                  {row.status === 'designar' ? 'Asignar equipo' : 'Cambiar equipo'}
                                </Button>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={selectedSupervisor === 'todos_supervisores' ? 4 : 3} className="h-24 text-center text-slate-400 font-medium">
                          No se encontraron empleados.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto">
                <div className="border-2 border-dashed border-slate-200 rounded-[32px] py-24 flex flex-col items-center justify-center space-y-4 bg-slate-50/50">
                  <div className="bg-white p-4 rounded-full shadow-sm">
                    <Users className="w-12 h-12 text-slate-400" />
                  </div>
                  <p className="text-slate-500 font-medium text-lg text-center px-10">
                    Por favor, selecciona un supervisor para gestionar su equipo.
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
