"use client";

import { X, Cake } from "lucide-react";
import { useEmployeesBirthdays, EmpleadoCumpleanos } from "../hooks/useEmployeesBirthdays";

interface BirthdaysModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BirthdaysModal({ isOpen, onClose }: BirthdaysModalProps) {
  const { birthdaysList, isLoading } = useEmployeesBirthdays();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-white dark:bg-[#151c2c] rounded-[32px] w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col text-left border border-slate-200 dark:border-[#243049] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-5 text-white flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Cake size={22} />
            <h2 className="text-xl font-black uppercase tracking-tight">
              Próximos Cumpleaños
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="hover:bg-white/20 p-1.5 rounded-full transition-colors text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Lista de Cumpleaños desde la BD */}
        <div className="p-5 overflow-y-auto bg-slate-50 dark:bg-[#0b0f19] space-y-3 flex-1">
          {isLoading ? (
            <p className="text-center py-8 text-xs font-bold text-slate-400">
              Consultando registros...
            </p>
          ) : birthdaysList && birthdaysList.length > 0 ? (
            birthdaysList.map((item: EmpleadoCumpleanos) => (
              <div
                key={item.id}
                className="bg-white dark:bg-[#151c2c] p-3.5 rounded-2xl flex items-center justify-between border border-slate-200 dark:border-[#243049]"
              >
                <div className="flex items-center gap-3">
                  {item.photo ? (
                    <img
                      src={item.photo}
                      alt={item.name || "Empleado"}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-9 w-9 rounded-full bg-pink-100 dark:bg-pink-950/50 text-pink-600 dark:text-pink-400 flex items-center justify-center font-black text-xs uppercase">
                      {/* Solución aplicada en esta línea */}
                      {item.name?.substring(0, 2) || "??"}
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-black text-slate-900 dark:text-white uppercase leading-tight">
                      {item.name || "Sin nombre"}
                    </p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                      {item.area || "Sin área"}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-pink-600 dark:text-pink-400 uppercase">
                    {item.birthdayStr || "S/F"}
                  </span>
                  <p className="text-[9px] font-bold text-slate-400">
                    {item.diffDays === 0
                      ? "¡Hoy! 🎉"
                      : item.diffDays !== undefined
                      ? `En ${item.diffDays} días`
                      : ""}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center py-8 text-xs font-bold text-slate-400">
              No hay cumpleaños registrados para este periodo.
            </p>
          )}
        </div>

      </div>
    </div>
  );
}