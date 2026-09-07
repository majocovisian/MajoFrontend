"use client";

import { useState, useRef, useEffect } from "react";
import {
  Search,
  MessageSquarePlus,
  MoreVertical,
  Trash2,
  Check,
  CheckCheck,
  Bell,
  BellOff,
  Pin,
  Users,
  ShieldCheck,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useSession } from "@/features/auth/hooks/useSession";
import type { Conversacion } from "../types/chat.types";

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";

interface ChatSidebarProps {
  conversaciones: Conversacion[];
  conversacionActivaId: number | null;
  cargando: boolean;
  usuariosEnLinea: Set<number>;
  usuariosEscribiendo: Record<number, number[]>;
  userId: number;
  esAdminGlobal: boolean;
  onSelectConversacion: (conv: Conversacion) => void;
  onNuevoChat: () => void;
  onNuevoGrupo: () => void;
  onOpenAdminPermissions: () => void;
  onToggleFijar: (id: number, fijado: boolean) => void;
  onToggleNotificaciones: (id: number, activas: boolean) => void;
  onEliminarConversacion: (id: number) => void;
}

export function ChatSidebar({
  conversaciones,
  conversacionActivaId,
  cargando,
  usuariosEnLinea,
  usuariosEscribiendo,
  userId,
  esAdminGlobal,
  onSelectConversacion,
  onNuevoChat,
  onNuevoGrupo,
  onOpenAdminPermissions,
  onToggleFijar,
  onToggleNotificaciones,
  onEliminarConversacion,
}: ChatSidebarProps) {
  const [busqueda, setBusqueda] = useState("");
  const [menuAbierto, setMenuAbierto] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { getRole } = useSession();
  const rol = getRole();

  // DEBUG: Verificar si llegan datos
  useEffect(() => {
    console.log(
      "[SIDEBAR DEBUG] Conversaciones recibidas:",
      conversaciones.length,
    );
    console.log("[SIDEBAR DEBUG] UserId actual:", userId);
    console.log("[SIDEBAR DEBUG] Cargando:", cargando);
  }, [conversaciones, userId, cargando]);

  const esSupervisorOAdmin =
    rol?.toUpperCase() === "SUPERVISOR" || rol?.toUpperCase() === "ADMIN";

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuAbierto(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Filtro seguro contra null/undefined
  const filtradas = (conversaciones || []).filter((c) => {
    if (!c.nombre) return true;
    return c.nombre.toLowerCase().includes(busqueda.toLowerCase());
  });

  const obtenerNombre = (c: Conversacion) => c.nombre || "Conversación";

  const obtenerOtroParticipanteId = (c: Conversacion) =>
    c.participantes?.find((id) => id !== userId);

  const estaEnLinea = (c: Conversacion) => {
    if (c.tipo === "grupo") return false;
    const otroId = obtenerOtroParticipanteId(c);
    return otroId ? usuariosEnLinea.has(otroId) : false;
  };

  const escribiendoEnConv = (c: Conversacion) => {
    const ids = usuariosEscribiendo[c.id] ?? [];
    return ids.filter((id) => id !== userId).length > 0;
  };

  const obtenerPreview = (c: Conversacion) => {
    if (escribiendoEnConv(c)) return "escribiendo...";
    if (!c.ultimo_mensaje) return "Sin mensajes";
    const msg = c.ultimo_mensaje;
    if (msg.anulado) return "🚫 Mensaje eliminado";
    const prefijo =
      c.tipo === "grupo" && msg.id_remitente !== userId
        ? `${msg.remitente.usuario_detalle?.nombres ?? ""}: `
        : "";
    if (msg.adjuntos.length > 0 && !msg.texto)
      return `${prefijo}📎 Archivo adjunto`;
    return `${prefijo}${msg.texto ?? "📎 Archivo adjunto"}`;
  };

  const obtenerHora = (c: Conversacion) => {
    if (!c.ultimo_mensaje) return "";
    try {
      return format(new Date(c.ultimo_mensaje.creado_en), "HH:mm", {
        locale: es,
      });
    } catch {
      return "";
    }
  };

  const mensajeEsMio = (c: Conversacion) => {
    if (!c.ultimo_mensaje) return false;
    return c.ultimo_mensaje.id_remitente === userId;
  };

  return (
    <div className="w-full md:w-[380px] lg:w-[420px] h-full flex flex-col bg-slate-50 dark:bg-[#111b21] border-r border-gray-200 dark:border-[#2a3942]">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-100 dark:bg-[#202c33]">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-[#e9edef]">Chats</h2>
        <div className="flex items-center gap-1">
          <button
            onClick={onNuevoChat}
            className="p-2 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full transition-colors"
            title="Nueva conversación"
          >
            <MessageSquarePlus className="w-5 h-5 text-[#aebac1]" />
          </button>
          {esSupervisorOAdmin && (
            <button
              onClick={onNuevoGrupo}
              className="p-2 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full transition-colors"
              title="Crear grupo"
            >
              <Users className="w-5 h-5 text-[#aebac1]" />
            </button>
          )}
          {esAdminGlobal && (
            <button
              onClick={onOpenAdminPermissions}
              className="p-2 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full transition-colors"
              title="Permisos de acceso al Admin"
            >
              <ShieldCheck className="w-5 h-5 text-[#06cf9c]" />
            </button>
          )}
        </div>
      </div>

      <div className="px-3 py-2 bg-white dark:bg-[#111b21]">
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-[#202c33] rounded-lg px-3 py-1.5">
          <Search className="w-4 h-4 text-gray-500 dark:text-[#8696a0]" />
          <input
            className="flex-1 bg-transparent text-sm text-gray-800 dark:text-[#e9edef] outline-none placeholder:text-gray-500 dark:placeholder:text-[#8696a0]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {cargando ? (
          <div className="flex items-center justify-center h-32 text-slate-500 dark:text-[#8696a0] text-sm">
            Cargando chats...
          </div>
        ) : filtradas.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-slate-500 dark:text-[#8696a0] text-sm gap-2">
            <span>No hay conversaciones</span>
            {/* DEBUG INFO */}
            <span className="text-xs opacity-50">
              Total: {(conversaciones || []).length} | User: {userId}
            </span>
          </div>
        ) : (
          filtradas.map((c) => (
            <div
              key={c.id}
              onClick={() => {
                onSelectConversacion(c);
                setMenuAbierto(null);
              }}
              className={`flex items-center gap-3 px-3 py-3 cursor-pointer transition-colors border-b border-[#2a3942]/50 relative group ${conversacionActivaId === c.id
                ? "bg-slate-200 dark:bg-[#2a3942]"
                : "hover:bg-slate-100 dark:hover:bg-[#202c33]"
                }`}
            >
              <div className="relative shrink-0">
                {c.url_foto ? (
                  <img
                    src={
                      c.url_foto.startsWith("http")
                        ? c.url_foto
                        : `${API_URL}${c.url_foto}`
                    }
                    alt=""
                    className="w-12 h-12 rounded-full object-cover bg-[#2a3942]"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                      (
                        e.target as HTMLImageElement
                      ).nextElementSibling?.classList.remove("hidden");
                    }}
                  />
                ) : null}
                <div
                  className={`w-12 h-12 rounded-full bg-[#2a3942] flex items-center justify-center text-[#8696a0] text-lg font-semibold ${c.url_foto ? "hidden" : ""
                    }`}
                >
                  {obtenerNombre(c)[0].toUpperCase()}
                </div>
                {estaEnLinea(c) && (
                  <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#111b21]" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-[#e9edef] text-[15px] font-normal truncate flex items-center gap-1">
                    {obtenerNombre(c)}
                    {c.fijado && <Pin className="w-3 h-3 text-[#8696a0]" />}
                  </span>
                  <span
                    className={`text-xs shrink-0 ml-2 ${c.no_leidos > 0 ? "text-[#06cf9c]" : "text-[#8696a0]"
                      }`}
                  >
                    {obtenerHora(c)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <div className="flex items-center gap-1 flex-1 min-w-0">
                    {mensajeEsMio(c) &&
                      c.ultimo_mensaje &&
                      (c.no_leidos === 0 ? (
                        <CheckCheck className="w-4 h-4 text-[#53bdeb] shrink-0" />
                      ) : (
                        <Check className="w-4 h-4 text-[#8696a0] shrink-0" />
                      ))}
                    <span
                      className={`text-sm truncate ${escribiendoEnConv(c)
                        ? "text-[#06cf9c] italic"
                        : "text-[#8696a0]"
                        }`}
                    >
                      {obtenerPreview(c)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 ml-2 shrink-0">
                    {!c.notificaciones_activas && (
                      <BellOff className="w-3.5 h-3.5 text-[#8696a0]" />
                    )}
                    {c.no_leidos > 0 && (
                      <span className="bg-[#06cf9c] text-[#111b21] text-[11px] font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
                        {c.no_leidos}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div
                ref={menuAbierto === c.id ? menuRef : undefined}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuAbierto(menuAbierto === c.id ? null : c.id);
                  }}
                  className="p-1 hover:bg-[#3b4a54] rounded-full"
                >
                  <MoreVertical className="w-4 h-4 text-[#8696a0]" />
                </button>

                {menuAbierto === c.id && (
                  <div className="absolute top-8 right-0 bg-[#233138] rounded-lg shadow-xl border border-[#2a3942] py-1 z-30 min-w-[180px]">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFijar(c.id, !c.fijado);
                        setMenuAbierto(null);
                      }}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-[#e9edef] hover:bg-[#2a3942] w-full"
                    >
                      <Pin className="w-4 h-4" />{" "}
                      {c.fijado ? "Desfijar chat" : "Fijar chat"}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleNotificaciones(c.id, !c.notificaciones_activas);
                        setMenuAbierto(null);
                      }}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-[#e9edef] hover:bg-[#2a3942] w-full"
                    >
                      {c.notificaciones_activas ? (
                        <BellOff className="w-4 h-4" />
                      ) : (
                        <Bell className="w-4 h-4" />
                      )}
                      {c.notificaciones_activas
                        ? "Silenciar"
                        : "Activar sonido"}
                    </button>
                    <div className="h-px bg-[#2a3942] my-1" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEliminarConversacion(c.id);
                        setMenuAbierto(null);
                      }}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-[#2a3942] w-full"
                    >
                      <Trash2 className="w-4 h-4" /> Eliminar chat
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
