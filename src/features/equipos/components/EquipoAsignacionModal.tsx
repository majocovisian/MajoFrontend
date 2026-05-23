import * as React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, CheckCircle2, UserCheck, Users2, GitMerge, Undo2, AlertTriangle } from "lucide-react";
import type { EmpleadoEquipo, TableDataBySupervisor } from "@/types/equipo.types";
import { equiposService } from "../services/equiposService";
import type { MergeHistoryEntry } from "../hooks/useEquipos";

// ─── Modal Editar empleado ─────────────────────────────────────────────────
interface EditModalProps {
  emp: EmpleadoEquipo;
  onClose: () => void;
  onSave: (data: Partial<EmpleadoEquipo>) => void;
}

export function EquipoEditModal({ emp, onClose, onSave }: EditModalProps) {
  const campanias = equiposService.getMockCampanias();
  const [form, setForm] = React.useState({ name: emp.name, puesto: emp.puesto, campania: emp.campania });
  const set = (field: string, val: string) => setForm(p => ({ ...p, [field]: val }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-800">Editar empleado</h2>
          <button aria-label="Cerrar" title="Cerrar" onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-600">Nombre Completo</Label>
            <Input value={form.name} onChange={e => set("name", e.target.value)} className="h-10 rounded-xl border-slate-200 text-sm" />
          </div>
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
                  {campanias.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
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

// ─── Modal Eliminar empleado ──────────────────────────────────────────────
interface DeleteModalProps {
  emp: EmpleadoEquipo;
  onClose: () => void;
  onConfirm: () => void;
}

export function EquipoDeleteModal({ emp, onClose, onConfirm }: DeleteModalProps) {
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
            <Button onClick={onConfirm} className="flex-1 h-10 rounded-xl font-bold bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-100 transition-all hover:scale-[1.02]">Eliminar</Button>
          </div>
        </div>
      </div>
    </div>
  );
}


// ─── Modal Cambiar supervisor ──────────────────────────────────────────────
interface ChangeSupervisorModalProps {
  emp: EmpleadoEquipo;
  supervisores: string[];
  onClose: () => void;
  onSave: (newSupervisor: string) => void;
}

export function EquipoAsignacionModal({ emp, supervisores, onClose, onSave }: ChangeSupervisorModalProps) {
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
          <button aria-label="Cerrar" title="Cerrar" onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors">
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
                {supervisores.filter(s => s !== emp.supervisor).map(s => (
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
            onClick={() => onSave(selectedSupervisor)}
            className="bg-[#2563eb] hover:bg-[#1d4ed8] font-bold rounded-xl h-10 px-6 flex items-center gap-2 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="w-4 h-4" /> Cambiar Supervisor
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal Unir Equipos ────────────────────────────────────────────────────
interface MergeModalProps {
  data: TableDataBySupervisor;
  onClose: () => void;
  onMerge: (from: string, to: string, empIds: number[]) => void;
}

export function EquipoMergeModal({ data, onClose, onMerge }: MergeModalProps) {
  const supervisores = Object.keys(data);
  const [supTo, setSupTo] = React.useState<string>("");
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
    setSelectedBySuper(prev => ({ ...prev, [supervisor]: allSelected ? [] : emps.map(e => e.id) }));
  };

  const totalSelected = Object.entries(selectedBySuper)
    .filter(([sup]) => sup !== supTo)
    .reduce((sum, [, ids]) => sum + ids.length, 0);

  const handleMerge = () => {
    if (!supTo || totalSelected === 0) return;
    Object.entries(selectedBySuper).forEach(([sup, ids]) => {
      if (sup !== supTo && ids.length > 0) onMerge(sup, supTo, ids);
    });
  };

  const supColors: Record<number, { bg: string; border: string; text: string; badge: string }> = {
    0: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-800' },
    1: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-800' },
    2: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', badge: 'bg-orange-100 text-orange-800' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-purple-50">
              <GitMerge className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">Unir Equipos</h2>
              <p className="text-[10px] text-slate-400 font-semibold">Selecciona empleados y transfiérelos a otro supervisor</p>
            </div>
          </div>
          <button aria-label="Cerrar modal" title="Cerrar modal" onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors">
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
              <div key={sup} className={`rounded-2xl border-2 transition-all duration-300 overflow-hidden ${isDestination ? 'border-purple-400 bg-purple-50/50 ring-2 ring-purple-200' : `${colors.border} ${colors.bg}`}`}>
                <div className={`flex items-center justify-between px-4 py-3 ${isDestination ? 'bg-purple-100/60' : ''}`}>
                  <div className="flex items-center gap-3">
                    <div className={`h-9 w-9 rounded-lg flex items-center justify-center font-black text-sm ${isDestination ? 'bg-purple-200 text-purple-800' : colors.badge}`}>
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
                    <button onClick={() => toggleAll(sup)} className="text-[10px] font-bold text-slate-500 hover:text-slate-800 transition-colors px-2 py-1 rounded-lg hover:bg-white/60">
                      {emps.every(e => selected.includes(e.id)) ? 'Deseleccionar' : 'Seleccionar todos'}
                    </button>
                  )}
                </div>

                {emps.length > 0 ? (
                  <div className="border-t border-slate-200/60">
                    {emps.map(emp => (
                      <label key={emp.id} className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-all border-b border-slate-100/60 last:border-b-0 ${isDestination ? 'opacity-50 cursor-default bg-purple-50/30' : selected.includes(emp.id) ? 'bg-white/80 shadow-sm' : 'hover:bg-white/50'}`}>
                        {!isDestination && (
                          <input type="checkbox" checked={selected.includes(emp.id)} onChange={() => toggleId(sup, emp.id)} className="w-4 h-4 rounded" />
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

          <div className="space-y-1.5 pt-2">
            <Label className="text-xs font-bold text-slate-600">Supervisor Destino (unir hacia)</Label>
            <Select value={supTo} onValueChange={(val) => { setSupTo(val); setSelectedBySuper(prev => ({ ...prev, [val]: [] })); }}>
              <SelectTrigger className="h-11 rounded-xl border-purple-200 text-sm bg-purple-50/50">
                <SelectValue placeholder="Selecciona supervisor destino..." />
              </SelectTrigger>
              <SelectContent>
                {supervisores.map(s => <SelectItem key={s} value={s} className="text-sm font-semibold">{s}</SelectItem>)}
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

// ─── Historial de uniones (sub-componente visual) ─────────────────────────
interface MergeHistoryPanelProps {
  mergeHistory: MergeHistoryEntry[];
  onUndo: (idx: number) => void;
}

export function EquipoMergeHistoryPanel({ mergeHistory, onUndo }: MergeHistoryPanelProps) {
  if (mergeHistory.length === 0) return null;
  return (
    <div className="space-y-3 animate-in slide-in-from-top-4 duration-300">
      <div className="flex items-center gap-2 mb-1">
        <GitMerge className="w-4 h-4 text-purple-600" />
        <p className="text-xs font-black text-purple-800 uppercase tracking-wider">Historial de uniones ({mergeHistory.length})</p>
      </div>
      {mergeHistory.map((entry, idx) => (
        <div key={idx} className="bg-purple-50 border border-purple-200 rounded-2xl p-4 transition-all hover:shadow-md">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-purple-200 text-purple-800 font-black text-xs flex-shrink-0">#{idx + 1}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-black text-purple-700 bg-purple-100 px-2 py-0.5 rounded-md">{entry.from}</span>
                  <span className="text-[11px] text-purple-400 font-bold">→</span>
                  <span className="text-[11px] font-black text-purple-700 bg-purple-100 px-2 py-0.5 rounded-md">{entry.to}</span>
                </div>
                <p className="text-[10px] text-purple-500 font-semibold mt-1 truncate">{entry.empNames.join(', ')}</p>
              </div>
            </div>
            <Button onClick={() => onUndo(idx)} variant="outline" className="h-8 text-[10px] font-black rounded-lg px-3 border-purple-300 text-purple-700 hover:bg-purple-100 hover:border-purple-400 flex items-center gap-1.5 uppercase tracking-tight flex-shrink-0 transition-all hover:scale-105">
              <Undo2 className="w-3 h-3" /> Deshacer
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
