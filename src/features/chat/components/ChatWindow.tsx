"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Send, Search, ChevronDown, Pin, X } from "lucide-react";
import type { Mensaje, Conversacion, Adjunto } from "../types/chat.types";
import { MessageBubble } from "./MessageBubble";
import { ChatInput } from "./ChatInput";
import { DateSeparator } from "./DateSeparator";
import { AttachmentPreview, AdjuntoPendiente } from "./AttachmentPreview";

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";

interface ChatWindowProps {
  conversacion: Conversacion | null;
  mensajes: Mensaje[];
  cargandoMensajes: boolean;
  esAdmin: boolean;
  userId: number;
  tienePermisoAdmin: boolean;
  esConversacionConAdmin: boolean;
  usuariosEscribiendo: Record<number, number[]>;
  onEnviarMensaje: (
    texto: string,
    idRespuestaA?: number,
    adjuntos?: any[],
  ) => void;
  onEditarMensaje: (id: number, texto: string) => void;
  onBorrarMensaje: (id: number, paraTodos: boolean) => void;
  onFijarMensaje: (id: number, fijar: boolean) => void;
  onToggleReaccion: (id: number, emoji: string, yaReacciono: boolean) => void;
  onCargarMas: () => void;
  onNotificarEscribiendo: (id: number) => void;
  onEliminarConversacion: () => void;
  onAbrirConfiguracionGrupo: () => void;

  grabandoAudio: boolean;
  onSetGrabandoAudio: (grabando: boolean) => void;
  onCerrarPreviews: () => void;

  imagenPreview: string | null;
  onCerrarImagen: () => void;
  archivoPreview: Adjunto | null;
  onCerrarArchivo: () => void;
  onSetImagenPreview: (url: string | null) => void;
  onSetArchivoPreview: (adj: Adjunto | null) => void;
}

export function ChatWindow({
  conversacion,
  mensajes,
  cargandoMensajes,
  esAdmin,
  userId,
  tienePermisoAdmin,
  esConversacionConAdmin,
  usuariosEscribiendo,
  onEnviarMensaje,
  onEditarMensaje,
  onBorrarMensaje,
  onFijarMensaje,
  onToggleReaccion,
  onCargarMas,
  onNotificarEscribiendo,
  onEliminarConversacion,
  onAbrirConfiguracionGrupo,
  grabandoAudio,
  onSetGrabandoAudio,
  onCerrarPreviews,
  imagenPreview,
  onCerrarImagen,
  archivoPreview,
  onCerrarArchivo,
  onSetImagenPreview,
  onSetArchivoPreview,
}: ChatWindowProps) {
  const [respondiendoA, setRespondiendoA] = useState<Mensaje | null>(null);
  const [editandoMensajeId, setEditandoMensajeId] = useState<number | null>(
    null,
  );
  const [previewState, setPreviewState] = useState<{
    mostrar: boolean;
    adjuntos: AdjuntoPendiente[];
    indice: number;
    texto: string;
  }>({ mostrar: false, adjuntos: [], indice: 0, texto: "" });
  const [subiendo, setSubiendo] = useState(false);

  const mensajesEndRef = useRef<HTMLDivElement>(null);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    mensajesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes.length]);

  const handleCopiar = (t: string) => {
    navigator.clipboard.writeText(t).catch(() => { });
  };

  const scrollToMensaje = (id: number) => {
    const el = document.getElementById(`msg-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("bg-yellow-500/10");
      setTimeout(() => el.classList.remove("bg-yellow-500/10"), 2000);
    }
  };

  const procesarArchivos = useCallback(async (files: FileList | File[]) => {
    const nuevos: AdjuntoPendiente[] = [];
    const documentosASubir: File[] = [];

    for (const file of Array.from(files)) {
      if (file.type.startsWith("video/")) continue;

      const esDocumento =
        !file.type.startsWith("image/") && !file.type.startsWith("audio/");

      if (esDocumento) {
        documentosASubir.push(file);
      } else {
        const preview = URL.createObjectURL(file);
        nuevos.push({
          nombre: file.name,
          tipo: file.type,
          url: "",
          size: file.size,
          preview,
          file: file,
        });
      }
    }

    if (documentosASubir.length > 0) {
      try {
        const { chatService } = await import("../services/chat.service");
        const documentosSubidos = await Promise.all(
          documentosASubir.map(
            async (file) => await chatService.subirArchivo(file),
          ),
        );

        const todosLosAdjuntos = [
          ...nuevos,
          ...documentosSubidos.map((doc) => ({
            ...doc,
            size: Number(doc.size) || 0,
            preview: undefined,
            file: undefined,
          })),
        ];

        if (todosLosAdjuntos.length > 0) {
          setPreviewState((prev) => ({
            mostrar: true,
            adjuntos: [...prev.adjuntos, ...todosLosAdjuntos],
            indice: prev.adjuntos.length,
            texto: prev.texto,
          }));
        }
      } catch (error) {
        console.error("Error subiendo documentos:", error);
      }
    } else if (nuevos.length > 0) {
      setPreviewState((prev) => ({
        mostrar: true,
        adjuntos: [...prev.adjuntos, ...nuevos],
        indice: prev.adjuntos.length,
        texto: prev.texto,
      }));
    }
  }, []);

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) procesarArchivos([file]);
          return;
        }
      }
    },
    [procesarArchivos],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer.files.length > 0) {
        procesarArchivos(e.dataTransfer.files);
      }
    },
    [procesarArchivos],
  );

  const handleAgregarAdjuntos = useCallback((nuevos: AdjuntoPendiente[]) => {
    if (nuevos.length === 0) return;
    setPreviewState((prev) => ({
      mostrar: true,
      adjuntos: [...prev.adjuntos, ...nuevos],
      indice: prev.adjuntos.length,
      texto: prev.texto,
    }));
  }, []);

  const handlePreviewEnviar = async () => {
    // ✅ Bloqueo preventivo para adjuntos también
    const estaBloqueado = esConversacionConAdmin && !tienePermisoAdmin;
    if (subiendo || previewState.adjuntos.length === 0 || estaBloqueado) return;

    setSubiendo(true);
    try {
      const { chatService } = await import("../services/chat.service");

      const adjuntosSubidos = await Promise.all(
        previewState.adjuntos.map(async (adj) => {
          if (adj.url && adj.url.startsWith("/uploads/")) {
            return {
              nombre: adj.nombre,
              tipo: adj.tipo,
              url: adj.url,
              size: Number(adj.size) || 0,
            };
          }

          if (adj.file) {
            return await chatService.subirArchivo(adj.file);
          }

          const response = await fetch(adj.preview || adj.url);
          const blob = await response.blob();
          const file = new File([blob], adj.nombre, { type: adj.tipo });
          return await chatService.subirArchivo(file);
        }),
      );

      onEnviarMensaje(previewState.texto, respondiendoA?.id, adjuntosSubidos);

      previewState.adjuntos.forEach((a) => {
        if (a.preview) URL.revokeObjectURL(a.preview);
      });
      setPreviewState({ mostrar: false, adjuntos: [], indice: 0, texto: "" });
      setRespondiendoA(null);
    } catch (err) {
      console.error("Error al enviar adjuntos:", err);
    } finally {
      setSubiendo(false);
    }
  };

  const handleQuitarAdjunto = (index: number) => {
    setPreviewState((prev) => {
      const copia = [...prev.adjuntos];
      if (copia[index].preview) URL.revokeObjectURL(copia[index].preview!);
      copia.splice(index, 1);
      if (copia.length === 0)
        return { mostrar: false, adjuntos: [], indice: 0, texto: "" };
      const nuevoIndice =
        index <= prev.indice ? Math.max(0, prev.indice - 1) : prev.indice;
      return { ...prev, adjuntos: copia, indice: nuevoIndice };
    });
  };

  const conversacionVacia: Conversacion = {
    id: 0,
    tipo: "directo",
    nombre: "Conversación",
    url_foto: null,
    url_avatar: null,
    fijado: false,
    notificaciones_activas: true,
    ultimo_mensaje: null,
    no_leidos: 0,
    participantes: [],
    ultimo_mensaje_leido_id: null,
  };

  const conv = conversacion || conversacionVacia;

  const escribirEnCurso = conversacion
    ? (usuariosEscribiendo[conversacion.id] ?? [])
    : [];
  const mensajeFijado = mensajes.find((m) => m.fijado_en && !m.anulado);
  const nombreConv = conv.nombre ?? "Conversación";

  const mensajesPorFecha: Record<string, Mensaje[]> = {};
  mensajes.forEach((m) => {
    const key = new Date(m.creado_en).toISOString().split("T")[0];
    if (!mensajesPorFecha[key]) mensajesPorFecha[key] = [];
    mensajesPorFecha[key].push(m);
  });

  // ✅ LÓGICA CONDICIONAL EXACTA: Solo bloquea si es chat con admin Y no tiene permiso
  // Supervisores/Admins (esAdmin=true) o usuarios con permiso (tienePermisoAdmin=true) NUNCA se bloquean
  const estaBloqueado = esConversacionConAdmin && !tienePermisoAdmin;

  if (!conversacion && mensajes.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-100 dark:bg-[#222e35]">
        <div className="text-center max-w-md px-8">
          <div className="w-64 h-64 mx-auto mb-8 rounded-full bg-gray-200 dark:bg-[#2a3942] flex items-center justify-center">
            ...
          </div>
          <h2 className="text-3xl font-light text-gray-800 dark:text-[#e9edef] mb-4">
            Chat Empresarial
          </h2>
          <p className="text-gray-500 dark:text-[#8696a0] text-sm leading-relaxed">
            Envía mensajes, comparte documentos y colabora con tu equipo en tiempo real.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-100 dark:bg-[#0b141a]">
      <div className="flex items-center justify-between px-4 py-2 bg-white dark:bg-[#202c33] border-b border-slate-200 dark:border-[#2a3942] shrink-0">
        <div className="flex items-center gap-3">
          {conv.url_foto ? (
            <img
              src={
                conv.url_foto.startsWith("http")
                  ? conv.url_foto
                  : `${API_URL}${conv.url_foto}`
              }
              alt=""
              className="w-10 h-10 rounded-full object-cover bg-slate-200 dark:bg-[#2a3942]"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
                (
                  e.target as HTMLImageElement
                ).nextElementSibling?.classList.remove("hidden");
              }}
            />
          ) : null}
          <div
            className={`w-10 h-10 rounded-full bg-slate-200 dark:bg-[#2a3942] flex items-center justify-center text-slate-500 dark:text-[#8696a0] font-semibold ${conv.url_foto ? "hidden" : ""}`}
          >
            {nombreConv[0]}
          </div>
          <div>
            <h3 className="text-slate-800 dark:text-[#e9edef] text-base font-normal leading-tight">
              {nombreConv}
            </h3>
            <p className="text-slate-500 dark:text-[#8696a0] text-xs">
              {escribirEnCurso.length > 0 ? "escribiendo..." : "en línea"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-2 hover:bg-slate-100 dark:hover:bg-[#2a3942] rounded-full">
            <Search className="w-5 h-5 text-[#aebac1]" />
          </button>
          <button
            onClick={onEliminarConversacion}
            className="p-2 hover:bg-slate-100 dark:hover:bg-[#2a3942] rounded-full"
          >
            <ChevronDown className="w-5 h-5 text-[#aebac1] rotate-90" />
          </button>
        </div>
      </div>

      {!previewState.mostrar && mensajeFijado && (
        <div
          onClick={() => scrollToMensaje(mensajeFijado.id)}
          className="flex items-center gap-2 px-4 py-1.5 bg-[#1d282f] border-b border-[#2a3942] cursor-pointer hover:bg-[#253340] transition-colors shrink-0"
        >
          <Pin className="w-3.5 h-3.5 text-[#8696a0] shrink-0" />
          <span className="text-[13px] text-[#e9edef] truncate flex-1">
            {mensajeFijado.texto ?? "📎 Archivo adjunto"}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-[#8696a0] shrink-0" />
        </div>
      )}

      {previewState.mostrar ? (
        <div className="flex-1 min-h-0">
          <AttachmentPreview
            adjuntos={previewState.adjuntos}
            indiceActivo={previewState.indice}
            texto={previewState.texto}
            onTextoChange={(t) => setPreviewState((p) => ({ ...p, texto: t }))}
            onEnviar={handlePreviewEnviar}
            onCerrar={() => {
              previewState.adjuntos.forEach((a) => {
                if (a.preview) URL.revokeObjectURL(a.preview);
              });
              setPreviewState({
                mostrar: false,
                adjuntos: [],
                indice: 0,
                texto: "",
              });
            }}
            onQuitarAdjunto={handleQuitarAdjunto}
            onAgregarMas={() => fileInputRef.current?.click()}
            onSelectAdjunto={(i) =>
              setPreviewState((p) => ({ ...p, indice: i }))
            }
            subiendo={subiendo}
          />
        </div>
      ) : (
        <div
          ref={contenedorRef}
          onPaste={handlePaste}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="custom-scrollbar flex-1 overflow-y-auto px-[6%] py-2 bg-slate-100 dark:bg-[#0b141a]"
        >
          {cargandoMensajes && (
            <div className="text-center text-[#8696a0] text-sm py-4">
              Cargando mensajes...
            </div>
          )}
          {Object.entries(mensajesPorFecha).map(([fechaKey, msgs]) => (
            <div key={fechaKey}>
              <DateSeparator date={msgs[0].creado_en} />
              {msgs.map((m) => (
                <MessageBubble
                  key={m.id}
                  mensaje={m}
                  esPropio={Number(m.id_remitente) === userId}
                  esAdmin={esAdmin}
                  userId={userId}
                  onResponder={setRespondiendoA}
                  onStartEdit={(id, t) => {
                    setEditandoMensajeId(id);
                  }}
                  onBorrar={onBorrarMensaje}
                  onFijar={onFijarMensaje}
                  onToggleReaccion={onToggleReaccion}
                  onPreviewImage={onSetImagenPreview}
                  onPreviewFile={onSetArchivoPreview}
                  onCopiar={handleCopiar}
                />
              ))}
            </div>
          ))}
          {escribirEnCurso.length > 0 && (
            <div className="flex items-center gap-2 px-2 py-1.5 text-[#8696a0] text-[13px] italic">
              <span className="flex gap-0.5">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="w-1.5 h-1.5 bg-[#8696a0] rounded-full animate-bounce"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </span>
              escribiendo...
            </div>
          )}
          <div ref={mensajesEndRef} />
        </div>
      )}

      {!previewState.mostrar && (
        <ChatInput
          conversacionId={conv.id}
          editandoMensajeId={editandoMensajeId}
          respondiendoA={respondiendoA}
          mensajes={mensajes}
          adjuntosPendientes={previewState.adjuntos}
          subiendo={subiendo}
          estaBloqueado={estaBloqueado}
          onEnviarMensaje={onEnviarMensaje}
          onEditarMensaje={onEditarMensaje}
          onNotificarEscribiendo={onNotificarEscribiendo}
          onCancelEdit={() => setEditandoMensajeId(null)}
          onCancelReply={() => setRespondiendoA(null)}
          onAgregarAdjuntos={handleAgregarAdjuntos}
          onEnviarAdjuntosPendientes={handlePreviewEnviar}
          fileInputRef={fileInputRef}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar"
        className="hidden"
        onChange={async (e) => {
          if (e.target.files && e.target.files.length > 0) {
            await procesarArchivos(e.target.files);
            e.target.value = "";
          }
        }}
      />

      {imagenPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/70"
          onClick={onCerrarImagen}
        >
          <button
            onClick={onCerrarImagen}
            className="absolute top-4 right-4 p-2 bg-[#2a3942] rounded-full hover:bg-[#3b4a54] z-10"
          >
            <X className="w-5 h-5 text-white" />
          </button>
          <img
            src={imagenPreview}
            alt=""
            className="max-w-[95vw] max-h-[95vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {archivoPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/70"
          onClick={onCerrarArchivo}
        >
          <div
            className="bg-[#233138] rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl border border-[#2a3942] text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[#8696a0] text-sm mb-4">
              Este archivo no se puede previsualizar
            </p>
            <p className="text-[#e9edef] text-sm mb-6 truncate">
              {archivoPreview.nombre}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={onCerrarArchivo}
                className="px-4 py-2 bg-[#2a3942] hover:bg-[#3b4a54] text-[#e9edef] rounded-lg text-sm"
              >
                Cerrar
              </button>
              <button
                onClick={() => {
                  const l = document.createElement("a");
                  l.href = `${API_URL}${archivoPreview.url}`;
                  l.download = archivoPreview.nombre;
                  l.click();
                }}
                className="px-4 py-2 bg-[#06cf9c] hover:bg-[#05b389] text-[#111b21] rounded-lg text-sm font-semibold"
              >
                Descargar
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(134, 150, 160, 0.15);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: rgba(134, 150, 160, 0.3);
        }
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(134, 150, 160, 0.15) transparent;
        }
      `}</style>
    </div>
  );
}
