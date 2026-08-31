"use client";
import * as React from "react";
import { Search, X, Users, User, Shield } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { ChatContact } from "@/types/chat.types";

interface Props {
  open: boolean;
  onClose: () => void;
  directory: ChatContact[];
  onSelect: (contact: ChatContact) => void;
}

export function NuevaConversacionModal({
  open,
  onClose,
  directory,
  onSelect,
}: Props) {
  const [q, setQ] = React.useState("");

  if (!open) return null;

  const filtered = directory.filter((c) =>
    [c.nombre, c.cargo ?? "", c.equipo ?? "", c.tipo]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase()),
  );

  // Agrupar por tipo
  const admins = filtered.filter((c) => c.tipo === "admin");
  const supervisors = filtered.filter((c) => c.tipo === "supervisor");
  const employees = filtered.filter(
    (c) => c.tipo === "empleado" || c.tipo === "equipo",
  );

  const renderGroup = (
    title: string,
    items: ChatContact[],
    icon: React.ReactNode,
  ) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-4">
        <div className="flex items-center gap-2 px-2 py-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {icon}
          {title}
        </div>
        <div className="space-y-1">
          {items.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                onSelect(c);
                onClose();
              }}
              className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Avatar className="h-10 w-10 shrink-0 border border-slate-200 dark:border-slate-700">
                {c.avatar ? <AvatarImage src={c.avatar} /> : null}
                <AvatarFallback className="bg-[#004a99] text-[10px] font-black text-white dark:bg-blue-600">
                  {c.nombre.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {c.nombre}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {c.cargo ?? c.canal}
                </p>
              </div>
              {c.puedeHablarConAdmin && (
                <Badge
                  variant="outline"
                  className="h-5 w-5 rounded-full border-emerald-500/30 bg-emerald-500/10 p-0 text-emerald-600 dark:text-emerald-400"
                >
                  <Shield className="h-3 w-3" />
                </Badge>
              )}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b border-slate-200 p-4 dark:border-slate-700">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight text-[#004a99] dark:text-blue-400">
                Nueva Conversación
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Selecciona un contacto para iniciar
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
              title="Cerrar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="relative mt-4">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por nombre, cargo..."
              className="h-10 w-full rounded-xl border-slate-200 bg-slate-50 pl-9 text-sm font-medium focus-visible:ring-[#004a99] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              autoFocus
            />
          </div>
        </div>

        {/* Content con Scroll Invisible */}
        <div
          className="flex-1 overflow-y-auto p-2 scrollbar-hide"
          style={{
            /* CSS para ocultar scrollbar en todos los navegadores */
            scrollbarWidth: "none" /* Firefox */,
            msOverflowStyle: "none" /* IE/Edge */,
          }}
        >
          <style jsx>{`
            div::-webkit-scrollbar {
              display: none; /* Chrome, Safari, Opera */
            }
          `}</style>

          {filtered.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center text-center">
              <div className="mb-2 rounded-full bg-slate-100 p-3 dark:bg-slate-800">
                <Search className="h-5 w-5 text-slate-400" />
              </div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                No se encontraron personas
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Intenta con otro término de búsqueda
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {renderGroup(
                "Administradores",
                admins,
                <Shield className="h-3 w-3" />,
              )}
              {renderGroup(
                "Supervisores",
                supervisors,
                <User className="h-3 w-3" />,
              )}
              {renderGroup(
                "Equipo y Empleados",
                employees,
                <Users className="h-3 w-3" />,
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
