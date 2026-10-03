"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Send, ChevronDown, Pin, X, Settings, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { BACKEND_URL } from "@/lib/config"; // ✅ NUEVO: Importamos la URL centralizada
import type { Mensaje, Conversacion, Adjunto } from "../types/chat.types";
import { MessageBubble } from "./MessageBubble";
import { ChatInput } from "./ChatInput";
import { DateSeparator } from "./DateSeparator";
import { AttachmentPreview, AdjuntoPendiente } from "./AttachmentPreview";
import { fechaPeruKey } from "../utils/fecha";

// ✅ Reemplazo seguro (sin el dominio hardcodeado)
const API_URL = BACKEND_URL;

const MAX_ARCHIVO_BYTES = 100 * 1024 * 1024; // 100 MB

/** "Hace 5 minutos" / "Hace 2 horas" / "Hace 3 días" / "Hace 2 meses"...
 * date-fns ya resuelve la unidad y el plural correctos en español - no hay
 * que reinventar los umbrales a mano. */
function formatearUltimaVez(fechaIso: string | null | undefined): string {
  if (!fechaIso) return "desconectado";
  try {
    const texto = formatDistanceToNow(new Date(fechaIso), {
      addSuffix: true,
      locale: es,
    });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  } catch {
    return "desconectado";
  }
}

interface ChatWindowProps {
  conversacion: Conversacion | null;
  mensajes: Mensaje[];
  cargandoMensajes: boolean;
  esAdmin: boolean;
  userId: number;
  tienePermisoAdmin: boolean;
  esConversacionConAdmin: boolean;
  usuariosEscribiendo: Record<number, number[]>;
  usuariosEnLinea: Set<number>;
  ultimasConexiones: Record<number, string | null>;
  onEnviarMensaje: (
    texto: string,
    idRespuestaA?: number,
    adjuntos?: any[],
  ) => void;
  onEditarMensaje: (id: number, texto: string) => void;
  onBorrarMensaje: (id: number, paraTodos: boolean) => void;
  onFijarMensaje: (id: number, fijar: boolean) => void;
  onToggleReaccion: (id: number, emoji: string, yaReacciono: boolean) => void;
  onReenviarMensaje: (m: Mensaje) => void;
  onCargarMas: () => void;
  onNotificarEscribiendo: (id: number) => void;
  onAbrirConfiguracionGrupo: () => void;
  onAbrirEliminarGrupo: () => void;
  esCreadorDeGrupo: boolean;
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
  usuariosEnLinea,
  ultimasConexiones,
  onEnviarMensaje,
  onEditarMensaje,
  onBorrarMensaje,
  onFijarMensaje,
  onToggleReaccion,
  onReenviarMensaje,
  onCargarMas,
  onNotificarEscribiendo,
  onAbrirConfiguracionGrupo,
  onAbrirEliminarGrupo,
  esCreadorDeGrupo,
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
  const [mostrarIrAbajo, setMostrarIrAbajo] = useState(false);

  const mensajesEndRef = useRef<HTMLDivElement>(null);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Se marca cuando cambia la conversación activa (o se abre una por
  // primera vez), para saltar al final una vez lleguen sus mensajes.
  const cambioConversacionRef = useRef(true);
  const ultimoMensajeIdRef = useRef<number | null>(null);

  useEffect(() => {
    cambioConversacionRef.current = true;
    setMostrarIrAbajo(false);
  }, [conversacion?.id]);

  const handleScrollMensajes = useCallback(() => {
    const el = contenedorRef.current;
    if (!el) return;
    const distanciaAlFinal = el.scrollHeight - el.scrollTop - el.clientHeight;
    setMostrarIrAbajo(distanciaAlFinal > 240);
  }, []);

  const irAlMensajeReciente = useCallback(() => {
    mensajesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (mensajes.length === 0) return;
    const ultimoMensaje = mensajes[mensajes.length - 1];
    const esMensajeNuevoAlFinal = ultimoMensaje.id !== ultimoMensajeIdRef.current;

    if (cambioConversacionRef.current) {
      // Apertura de conversación / carga inicial: ir al final sin animar.
      mensajesEndRef.current?.scrollIntoView({ behavior: "auto" });
      cambioConversacionRef.current = false;
    } else if (esMensajeNuevoAlFinal) {
      // "cargarMasMensajes" antepone mensajes viejos y no cambia el último,
      // así que solo entra aquí cuando el mensaje del final es realmente
      // nuevo (enviado o recibido en tiempo real).
      const esPropio = Number(ultimoMensaje.id_remitente) === userId;
      if (esPropio) {
        mensajesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }
      // Si es de otro usuario, no forzamos el scroll: se queda donde el
      // usuario estaba leyendo.
    }

    ultimoMensajeIdRef.current = ultimoMensaje.id;
  }, [mensajes, userId]);

  const handleCopiar = (t: string) => {
    navigator.clipboard.writeText(t).catch(() => { });
  };

  const scrollToMensaje = (id: number) => {
    const el = document.getElementById(`msg-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("bg-blue-500/10");
      setTimeout(() => el.classList.remove("bg-blue-500/10"), 2000);
    }
  };

  const procesarArchivos = useCallback(async (files: FileList | File[]) => {
    const nuevos: AdjuntoPendiente[] = [];
    const documentosASubir: File[] = [];

    for (const file of Array.from(files)) {
      if (file.size > MAX_ARCHIVO_BYTES) {
        toast.error("Archivo demasiado pesado", {
          description: `"${file.name}" pesa ${(file.size / (1024 * 1024)).toFixed(1)} MB. El sistema no permite archivos mayores a 100 MB; sube uno de menor peso.`,
        });
        continue;
      }
      const esDocumento =
        !file.type.startsWith("image/") &&
        !file.type.startsWith("audio/") &&
        !file.type.startsWith("video/");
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
          file,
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
      const imagenes: File[] = [];
      for (const item of Array.from(items)) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            // Las capturas pegadas llegan como "image.png": nombre único.
            const ext = file.type.split("/")[1] || "png";
            imagenes.push(
              new File([file], `captura_${Date.now()}_${imagenes.length}.${ext}`, {
                type: file.type,
              }),
            );
          }
        }
      }
      if (imagenes.length === 0) return;
      e.preventDefault();
      if (esConversacionConAdmin && !tienePermisoAdmin) return;
      procesarArchivos(imagenes);
    },
    [procesarArchivos, esConversacionConAdmin, tienePermisoAdmin],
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
          if (adj.file) return await chatService.subirArchivo(adj.file);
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
  const estaBloqueado = esConversacionConAdmin && !tienePermisoAdmin;

  // El estado (en línea / última vez) solo existe para chats directos - un
  // grupo no "está en línea" como entidad.
  const otroParticipanteId =
    conv.tipo === "directo"
      ? conv.participantes?.find((id) => id !== userId)
      : undefined;
  const otroEnLinea = otroParticipanteId
    ? usuariosEnLinea.has(otroParticipanteId)
    : false;
  const otroUltimaConexion =
    otroParticipanteId !== undefined
      ? ultimasConexiones[otroParticipanteId]
      : undefined;

  const mensajesPorFecha: Record<string, Mensaje[]> = {};
  mensajes.forEach((m) => {
    const key = fechaPeruKey(m.creado_en);
    if (!mensajesPorFecha[key]) mensajesPorFecha[key] = [];
    mensajesPorFecha[key].push(m);
  });

  if (!conversacion && mensajes.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 dark:bg-[#0f172a] text-base font-sans">
        <div className="text-center max-w-md px-8">
          <div className="w-64 h-64 mx-auto mb-8 rounded-full bg-blue-50 dark:bg-[#1e293b] flex items-center justify-center">
            <Send className="w-24 h-24 text-[#004a99] dark:text-blue-500 opacity-50" />
          </div>
          <h2 className="text-3xl font-bold text-[#004a99] dark:text-white mb-4">
            Chat Empresarial
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-base leading-relaxed">
            Envía mensajes, comparte documentos y colabora con tu equipo en
            tiempo real.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      onPaste={handlePaste}
      className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-[#0f172a] text-base font-sans overflow-hidden"
    >
      {/* Cabecera del Chat */}
      <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-[#1e293b] border-b border-gray-200 dark:border-[#334155] shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-3">
          {conv.url_foto ? (
            <img
              src={
                conv.url_foto.startsWith("http")
                  ? conv.url_foto
                  : `${API_URL}${conv.url_foto}`
              }
              alt=""
              className="w-10 h-10 rounded-full object-cover bg-gray-200 dark:bg-[#334155]"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
                (
                  e.target as HTMLImageElement
                ).nextElementSibling?.classList.remove("hidden");
              }}
            />
          ) : null}
          <div
            className={`w-10 h-10 rounded-full bg-[#004a99] dark:bg-blue-700 flex items-center justify-center text-white font-bold text-lg ${conv.url_foto ? "hidden" : ""
              }`}
          >
            {nombreConv[0]}
          </div>
          <div>
            <h3 className="text-gray-900 dark:text-white text-base font-bold leading-tight">
              {nombreConv}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-xs font-medium">
              {escribirEnCurso.length > 0 ? (
                <span className="text-emerald-600 dark:text-emerald-400 animate-pulse">
                  escribiendo...
                </span>
              ) : conv.tipo === "grupo" ? null : otroEnLinea ? (
                "en línea"
              ) : (
                formatearUltimaVez(otroUltimaConexion)
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {conv.tipo === "grupo" && (
            <button
              onClick={onAbrirConfiguracionGrupo}
              title="Editar grupo"
              className="p-2 hover:bg-blue-50 dark:hover:bg-[#334155] rounded-full transition-colors text-[#004a99] dark:text-blue-400"
            >
              <Settings className="w-5 h-5" />
            </button>
          )}
          {conv.tipo === "grupo" && esCreadorDeGrupo && (
            <button
              onClick={onAbrirEliminarGrupo}
              title="Eliminar grupo"
              className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors text-red-500 dark:text-red-400"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Mensaje Fijado */}
      {!previewState.mostrar && mensajeFijado && (
        <div
          onClick={() => scrollToMensaje(mensajeFijado.id)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-[#1e293b]/80 border-b border-blue-100 dark:border-[#334155] cursor-pointer hover:bg-blue-100 dark:hover:bg-[#334155] transition-colors shrink-0"
        >
          <Pin className="w-3.5 h-3.5 text-[#004a99] dark:text-blue-400 shrink-0" />
          <span className="text-sm text-gray-700 dark:text-gray-200 truncate flex-1 font-medium">
            {mensajeFijado.texto ?? "📎 Archivo adjunto"}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-[#004a99] dark:text-blue-400 shrink-0" />
        </div>
      )}

      {/* Área de Mensajes o Preview */}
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
        <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={contenedorRef}
          onScroll={handleScrollMensajes}
          className="custom-scrollbar relative min-h-0 flex-1 overflow-y-auto px-[6%] py-4 bg-slate-50 dark:bg-[#0f172a]"
        >
          {cargandoMensajes && (
            <div className="text-center text-gray-500 dark:text-gray-400 text-sm py-4 font-medium">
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
                  onStartEdit={(id) => setEditandoMensajeId(id)}
                  onBorrar={onBorrarMensaje}
                  onFijar={onFijarMensaje}
                  onToggleReaccion={onToggleReaccion}
                  onPreviewImage={onSetImagenPreview}
                  onPreviewFile={onSetArchivoPreview}
                  onCopiar={handleCopiar}
                  onReenviar={onReenviarMensaje}
                  onIrAMensajeOriginal={scrollToMensaje}
                />
              ))}
            </div>
          ))}
          {escribirEnCurso.length > 0 && (
            <div className="flex items-center gap-2 px-2 py-2 text-emerald-600 dark:text-emerald-400 text-sm italic font-medium">
              <span className="flex gap-0.5">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </span>
              escribiendo...
            </div>
          )}
          <div ref={mensajesEndRef} />
        </div>
        {mostrarIrAbajo && (
          <button
            type="button"
            onClick={irAlMensajeReciente}
            title="Ir al mensaje más reciente"
            aria-label="Ir al mensaje más reciente"
            className="absolute bottom-4 left-1/2 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[#004a99] shadow-lg transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-[#5C9DFF] dark:hover:bg-slate-700"
          >
            <ChevronDown size={20} />
          </button>
        )}
        </div>
      )}

      {/* Input Area con Dropzone Integrado */}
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
          // ✅ CONEXIÓN CRÍTICA PARA EL DROPZONE
          onDropFiles={procesarArchivos}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,audio/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar"
        className="hidden"
        onChange={async (e) => {
          if (e.target.files && e.target.files.length > 0) {
            await procesarArchivos(e.target.files);
            e.target.value = "";
          }
        }}
      />

      {/* Modal Imagen */}
      {imagenPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/80"
          onClick={onCerrarImagen}
        >
          <button
            onClick={onCerrarImagen}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full z-10 transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
          <img
            src={imagenPreview}
            alt=""
            className="max-w-[95vw] max-h-[95vh] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Modal Archivo */}
      {archivoPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/80"
          onClick={onCerrarArchivo}
        >
          <div
            className="bg-white dark:bg-[#1e293b] rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl border border-gray-200 dark:border-[#334155] text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
              Este archivo no se puede previsualizar
            </p>
            <p className="text-gray-900 dark:text-white text-base font-bold mb-6 truncate">
              {archivoPreview.nombre}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={onCerrarArchivo}
                className="px-4 py-2 bg-gray-100 dark:bg-[#334155] hover:bg-gray-200 dark:hover:bg-[#475569] text-gray-700 dark:text-gray-200 rounded-lg text-sm font-semibold transition-colors"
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
                className="px-4 py-2 bg-[#004a99] hover:bg-[#003a7a] text-white rounded-lg text-sm font-bold shadow-md transition-all"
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
          background-color: rgba(0, 74, 153, 0.15);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: rgba(0, 74, 153, 0.3);
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(59, 130, 246, 0.2);
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: rgba(59, 130, 246, 0.4);
        }
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(0, 74, 153, 0.15) transparent;
        }
        .dark .custom-scrollbar {
          scrollbar-color: rgba(59, 130, 246, 0.2) transparent;
        }
      `}</style>
    </div>
  );
}