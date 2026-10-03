"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { chatService } from "../services/chat.service";
import { useChatSocket } from "./useChatSocket";
import {
  getUsuariosEnLinea,
  getUltimasConexiones,
  subscribePresencia,
} from "../services/chatSocket";
import { useChatNotifications } from "./useChatNotifications";
import { useSession } from "@/features/auth/hooks/useSession";
import type {
  Conversacion,
  Mensaje,
  Reaccion,
  CrearMensajeDto,
  CrearConversacionDto,
} from "../types/chat.types";

export function useChat() {
  const { getUser } = useSession();
  const usuarioActual = getUser();
  const userId = usuarioActual?.id ?? 0;

  const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [conversacionActiva, setConversacionActiva] =
    useState<Conversacion | null>(null);
  const [cargando, setCargando] = useState(false);
  const [cargandoMensajes, setCargandoMensajes] = useState(false);
  const [esAdmin, setEsAdmin] = useState(false);
  const [usuariosEscribiendo, setUsuariosEscribiendo] = useState<
    Record<number, number[]>
  >({});
  const [usuariosEnLinea, setUsuariosEnLinea] = useState<Set<number>>(
    new Set(),
  );
  // idEmpleado -> ISO de su última conexión conocida (undefined = todavía
  // no sabemos nada de él). Solo tiene sentido para usuarios que NO están
  // en usuariosEnLinea.
  const [ultimasConexiones, setUltimasConexiones] = useState<
    Record<number, string | null>
  >({});

  // Estado reactivo del permiso propio, independiente de localStorage.
  // Se actualiza al instante cuando llega el evento por socket.
  const [permisoChatAdminLocal, setPermisoChatAdminLocal] = useState<boolean>(
    usuarioActual?.permiso_chat_admin ?? false,
  );

  const conversacionActivaIdRef = useRef<number | null>(null);

  const {
    reproducirSonido,
    solicitarPermisoNotificaciones,
    mostrarNotificacion,
  } = useChatNotifications();

  useEffect(() => {
    conversacionActivaIdRef.current = conversacionActiva?.id ?? null;
  }, [conversacionActiva]);

  const cargarConversaciones = useCallback(async () => {
    if (!userId || userId === 0) {
      setCargando(false);
      return [];
    }

    setCargando(true);
    try {
      const response = await chatService.obtenerConversaciones();
      const data = Array.isArray(response) ? response : [];

      const ordenadas = [...data].sort((a, b) => {
        if (a.fijado && !b.fijado) return -1;
        if (!a.fijado && b.fijado) return 1;
        const fechaA = a.ultimo_mensaje?.creado_en ?? "";
        const fechaB = b.ultimo_mensaje?.creado_en ?? "";
        return fechaB.localeCompare(fechaA);
      });

      setConversaciones(ordenadas);

      setConversacionActiva((prev) => {
        if (!prev) return prev;
        const actualizada = ordenadas.find((c) => c.id === prev.id);
        return actualizada ? { ...prev, ...actualizada } : prev;
      });

      return ordenadas;
    } catch (error: any) {
      console.error("Error cargando conversaciones:", error);
      return [];
    } finally {
      setCargando(false);
    }
  }, [userId]);

  const handlePermisoAdminActualizado = useCallback(
    (data: { idEmpleado: number; permitido: boolean }) => {
      if (data && data.idEmpleado === userId) {
        setPermisoChatAdminLocal(data.permitido);

        try {
          const authUserStr = localStorage.getItem("authUser");
          if (authUserStr) {
            const authUser = JSON.parse(authUserStr);
            authUser.permiso_chat_admin = data.permitido;
            localStorage.setItem("authUser", JSON.stringify(authUser));
            window.dispatchEvent(new Event("majo:session-change"));
          }
        } catch (e) {
          console.error("Error sincronizando authUser:", e);
        }
      }

      cargarConversaciones();
    },
    [userId, cargarConversaciones],
  );

  const handleNuevoMensaje = useCallback(
    (mensaje: Mensaje) => {
      const idActiva = conversacionActivaIdRef.current;

      if (mensaje.id_conversacion === idActiva) {
        setMensajes((prev) => {
          if (prev.some((m) => m.id === mensaje.id)) return prev;
          return [...prev, mensaje];
        });
      }

      setConversaciones((prev) => {
        const existe = prev.find((c) => c.id === mensaje.id_conversacion);

        if (!existe) {
          setTimeout(() => cargarConversaciones(), 0);
          return prev;
        }

        const updated = prev.map((c) =>
          c.id === mensaje.id_conversacion
            ? {
                ...c,
                ultimo_mensaje: mensaje,
                no_leidos: c.id === idActiva ? 0 : c.no_leidos + 1,
              }
            : c,
        );
        return updated.sort((a, b) => {
          if (a.fijado && !b.fijado) return -1;
          if (!a.fijado && b.fijado) return 1;
          const fechaA = a.ultimo_mensaje?.creado_en ?? "";
          const fechaB = b.ultimo_mensaje?.creado_en ?? "";
          return fechaB.localeCompare(fechaA);
        });
      });

      if (mensaje.id_remitente !== userId) {
        const conversacion = conversaciones.find(
          (c) => c.id === mensaje.id_conversacion,
        );
        if (conversacion?.notificaciones_activas !== false) {
          reproducirSonido();
          const nombre =
            `${mensaje.remitente.usuario_detalle?.nombres ?? ""} ${mensaje.remitente.usuario_detalle?.apellidos ?? ""}`.trim();
          mostrarNotificacion(nombre, mensaje.texto ?? "📎 Archivo adjunto");
        }
      }
    },
    [
      userId,
      conversaciones,
      reproducirSonido,
      mostrarNotificacion,
      cargarConversaciones,
    ],
  );

  const handleMensajeActualizado = useCallback((mensaje: Mensaje) => {
    setMensajes((prev) => prev.map((m) => (m.id === mensaje.id ? mensaje : m)));
  }, []);

  const handleMensajeLeido = useCallback(
    (data: {
      id_conversacion: number;
      id_mensaje: number;
      id_empleado: number;
    }) => {
      setConversaciones((prev) =>
        prev.map((c) =>
          c.id === data.id_conversacion
            ? { ...c, ultimo_mensaje_leido_id: data.id_mensaje }
            : c,
        ),
      );
    },
    [],
  );

  const handleUsuarioEscribiendo = useCallback(
    (data: { idEmpleado: number; id_conversacion: number }) => {
      if (data.idEmpleado === userId) return;
      setUsuariosEscribiendo((prev) => {
        const actuales = prev[data.id_conversacion] ?? [];
        if (!actuales.includes(data.idEmpleado)) {
          return {
            ...prev,
            [data.id_conversacion]: [...actuales, data.idEmpleado],
          };
        }
        return prev;
      });
      setTimeout(() => {
        setUsuariosEscribiendo((prev) => {
          const actuales = prev[data.id_conversacion] ?? [];
          return {
            ...prev,
            [data.id_conversacion]: actuales.filter(
              (id) => id !== data.idEmpleado,
            ),
          };
        });
      }, 3000);
    },
    [userId],
  );

  const handleReaccionAgregada = useCallback((reaccion: Reaccion) => {
    setMensajes((prev) =>
      prev.map((m) =>
        m.id === reaccion.id_mensaje
          ? { ...m, reacciones: [...m.reacciones, reaccion] }
          : m,
      ),
    );
  }, []);

  const handleReaccionQuitada = useCallback(
    (data: { id_mensaje: number; id_empleado: number; emoji: string }) => {
      setMensajes((prev) =>
        prev.map((m) =>
          m.id === data.id_mensaje
            ? {
                ...m,
                reacciones: m.reacciones.filter(
                  (r) =>
                    !(
                      r.id_empleado === data.id_empleado &&
                      r.emoji === data.emoji
                    ),
                ),
              }
            : m,
        ),
      );
    },
    [],
  );

  const handleConversacionEliminada = useCallback(
    (data: {
      id_conversacion: number;
      id_empleado?: number;
      paraTodos?: boolean;
    }) => {
      if (
        !data.paraTodos &&
        data.id_empleado !== undefined &&
        data.id_empleado !== userId
      ) {
        return;
      }
      setConversaciones((prev) =>
        prev.filter((c) => c.id !== data.id_conversacion),
      );
      setConversacionActiva((prev) =>
        prev && prev.id === data.id_conversacion ? null : prev,
      );
      setMensajes((prev) => (prev.length > 0 ? [] : prev));
    },
    [userId],
  );

  const handleSonidoNotificacion = useCallback(() => {
    reproducirSonido();
  }, [reproducirSonido]);

  // Te agregaron a un grupo (nuevo o existente): refrescamos la lista para
  // que aparezca sin esperar a que llegue un mensaje o recargar la página.
  const handleAgregadoAConversacion = useCallback(() => {
    cargarConversaciones();
  }, [cargarConversaciones]);

  // La presencia (usuariosEnLinea / ultimasConexiones) vive en el socket
  // singleton (services/chatSocket.ts), no en un listener montado solo
  // mientras /chat está abierto: la conexión arranca desde el login
  // (useChatPresence, en el layout) y el snapshot inicial puede llegar
  // mucho antes de que este hook exista. Acá solo leemos ese estado ya
  // acumulado y nos suscribimos a sus cambios.
  useEffect(() => {
    const sincronizar = () => {
      setUsuariosEnLinea(new Set(getUsuariosEnLinea()));
      setUltimasConexiones((prev) => {
        const desdeSocket = getUltimasConexiones();
        if (desdeSocket.size === 0) return prev;
        return { ...prev, ...Object.fromEntries(desdeSocket) };
      });
    };
    sincronizar(); // estado ya acumulado antes de este mount
    return subscribePresencia(sincronizar);
  }, []);

  const socket = useChatSocket({
    onNuevoMensaje: handleNuevoMensaje,
    onMensajeActualizado: handleMensajeActualizado,
    onMensajeLeido: handleMensajeLeido,
    onUsuarioEscribiendo: handleUsuarioEscribiendo,
    onReaccionAgregada: handleReaccionAgregada,
    onReaccionQuitada: handleReaccionQuitada,
    onConversacionEliminada: handleConversacionEliminada,
    onSonidoNotificacion: handleSonidoNotificacion,
    onPermisoAdminActualizado: handlePermisoAdminActualizado,
    onAgregadoAConversacion: handleAgregadoAConversacion,
  });

  // Semilla desde REST: mientras el snapshot del socket no llegue (o para
  // usuarios que nunca se desconectaron/conectaron durante esta sesión del
  // navegador), usamos el `otro_participante_ultimo_login` que ya calculó
  // el backend con su propio fallback a ultimo_login. Nunca pisamos un
  // valor que ya tengamos por socket (más reciente y confiable).
  useEffect(() => {
    setUltimasConexiones((prev) => {
      let cambio = false;
      const next = { ...prev };
      conversaciones.forEach((c) => {
        if (c.tipo !== "directo") return;
        const otroId = c.participantes?.find((id) => id !== userId);
        if (!otroId || otroId in next) return;
        if (c.otro_participante_ultimo_login !== undefined) {
          next[otroId] = c.otro_participante_ultimo_login;
          cambio = true;
        }
      });
      return cambio ? next : prev;
    });
  }, [conversaciones, userId]);

  const seleccionarConversacion = useCallback(
    async (conversacion: Conversacion) => {
      let convConNombre = { ...conversacion };

      if (
        !convConNombre.nombre ||
        convConNombre.nombre.trim() === "" ||
        convConNombre.nombre === "Conversación"
      ) {
        const otroParticipanteId = convConNombre.participantes?.find(
          (id) => id !== userId,
        );
        if (otroParticipanteId) {
          convConNombre.nombre = "Cargando...";
        } else {
          convConNombre.nombre = "Conversación";
        }
      }

      setConversacionActiva(convConNombre);
      setConversaciones((prev) =>
        prev.map((c) =>
          c.id === convConNombre.id ? { ...c, no_leidos: 0 } : c,
        ),
      );
      setCargandoMensajes(true);

      try {
        const data = await chatService.obtenerMensajes(
          convConNombre.id,
          undefined,
          50,
        );
        setMensajes(data);

        if (
          data.length > 0 &&
          (!conversacion.nombre || conversacion.nombre === "Cargando...")
        ) {
          const remitente = data[0].remitente;
          const nuevoNombre =
            `${remitente.usuario_detalle?.nombres} ${remitente.usuario_detalle?.apellidos}`.trim();
          if (nuevoNombre) {
            setConversacionActiva((prev) =>
              prev ? { ...prev, nombre: nuevoNombre } : null,
            );
            setConversaciones((prev) =>
              prev.map((c) =>
                c.id === convConNombre.id ? { ...c, nombre: nuevoNombre } : c,
              ),
            );
          }
        }

        if (data.length > 0) {
          socket.marcarLeido({
            id_conversacion: convConNombre.id,
            id_mensaje: data[data.length - 1].id,
          });
        }
      } catch (error) {
        console.error("Error cargando mensajes:", error);
      } finally {
        setCargandoMensajes(false);
      }
    },
    [socket, userId],
  );

  const cargarMasMensajes = useCallback(async () => {
    if (!conversacionActiva || cargandoMensajes || mensajes.length === 0) return;
    setCargandoMensajes(true);
    const cursorId = mensajes[0].id;

    try {
      const data = await chatService.obtenerMensajes(
        conversacionActiva.id,
        cursorId,
        50,
      );
      if (data.length > 0) {
        // Dedupe por id: si algo llegó por socket en el medio y se
        // solapa con esta página, no lo duplicamos en pantalla.
        setMensajes((prev) => {
          const idsExistentes = new Set(prev.map((m) => m.id));
          const nuevos = data.filter((m) => !idsExistentes.has(m.id));
          return [...nuevos, ...prev];
        });
      }
    } catch (error) {
      console.error("Error cargando más mensajes:", error);
    } finally {
      setCargandoMensajes(false);
    }
  }, [conversacionActiva, cargandoMensajes, mensajes]);

  const enviarMensaje = useCallback(
    (
      texto: string,
      idRespuestaA?: number,
      adjuntos?: CrearMensajeDto["adjuntos"],
    ) => {
      if (!conversacionActiva || (!texto.trim() && !adjuntos?.length)) return;
      socket.enviarMensaje({
        id_conversacion: conversacionActiva.id,
        texto: texto.trim() || undefined,
        id_respuesta_a: idRespuestaA,
        adjuntos,
      });
    },
    [conversacionActiva, socket],
  );

  const reenviarMensaje = useCallback(
    (mensaje: Mensaje, idsConversaciones: number[]) => {
      const adjuntos = mensaje.adjuntos?.length
        ? mensaje.adjuntos.map((a) => ({
            nombre: a.nombre,
            tipo: a.tipo,
            url: a.url,
            size: a.size ?? undefined,
          }))
        : undefined;

      idsConversaciones.forEach((idConversacion) => {
        socket.enviarMensaje({
          id_conversacion: idConversacion,
          texto: mensaje.texto?.trim() || undefined,
          adjuntos,
        });
      });
    },
    [socket],
  );

  const editarMensaje = useCallback(
    (idMensaje: number, texto: string) => {
      socket.actualizarMensaje({ id_mensaje: idMensaje, datos: { texto } });
    },
    [socket],
  );

  const borrarMensaje = useCallback(
    (idMensaje: number) => {
      socket.actualizarMensaje({
        id_mensaje: idMensaje,
        datos: { anulado: true },
      });
    },
    [socket],
  );

  const fijarMensaje = useCallback(
    (idMensaje: number, fijar: boolean) => {
      socket.actualizarMensaje({
        id_mensaje: idMensaje,
        datos: { fijado_en: fijar ? new Date().toISOString() : null },
      });
    },
    [socket],
  );

  const toggleReaccion = useCallback(
    (idMensaje: number, emoji: string, yaReacciono: boolean) => {
      if (yaReacciono) {
        socket.quitarReaccion({ id_mensaje: idMensaje, emoji });
      } else {
        socket.agregarReaccion({ id_mensaje: idMensaje, emoji });
      }
    },
    [socket],
  );

  const crearConversacion = useCallback(
    async (dto: CrearConversacionDto) => {
      try {
        const conversacionCreada = await chatService.crearConversacion(dto);
        if (!conversacionCreada) return null;

        // ✅ cargarConversaciones() devuelve la lista recién traída - hay que
        // usar ESE valor, no el estado `conversaciones` de este closure
        // (que todavía tiene la lista vieja mientras el fetch estaba en
        // curso). Si no, casi siempre caía al fallback de abajo con el
        // objeto "crudo" que devuelve el backend al crear, al que le falta
        // el campo `participantes` (#chat-participantes-undefined).
        const listaActualizada = await cargarConversaciones();
        const idCreada = Number(conversacionCreada.id);
        let conversacionFinal = listaActualizada.find((c) => c.id === idCreada);

        if (!conversacionFinal) {
          conversacionFinal = conversacionCreada as Conversacion;
          if (dto.tipo === "directo" && !conversacionFinal.nombre) {
            conversacionFinal.nombre = "Nuevo Chat";
          }
        }

        seleccionarConversacion(conversacionFinal);
        return conversacionFinal;
      } catch (error) {
        console.error("Error creando conversación:", error);
        return null;
      }
    },
    [cargarConversaciones, seleccionarConversacion],
  );

  const eliminarConversacion = useCallback(
    (idConversacion: number, paraTodos: boolean) => {
      if (paraTodos) {
        socket.eliminarConversacionParaTodos({
          id_conversacion: idConversacion,
        });
      } else {
        socket.eliminarConversacionParaMi({ id_conversacion: idConversacion });
      }
    },
    [socket],
  );

  const notificarEscribiendo = useCallback(
    (idConversacion: number) => {
      socket.escribiendo({ id_conversacion: idConversacion });
    },
    [socket],
  );

  const verificarAdmin = useCallback(async () => {
    try {
      const result = await chatService.verificarAdmin();
      setEsAdmin(result.esAdmin);
    } catch {
      setEsAdmin(false);
    }
  }, []);

  const toggleFijarChat = useCallback(
    async (idConversacion: number, fijado: boolean) => {
      try {
        await chatService.configurarFijado(idConversacion, fijado);
        setConversaciones((prev) =>
          prev
            .map((c) => (c.id === idConversacion ? { ...c, fijado } : c))
            .sort((a, b) => {
              if (a.fijado && !b.fijado) return -1;
              if (!a.fijado && b.fijado) return 1;
              const fechaA = a.ultimo_mensaje?.creado_en ?? "";
              const fechaB = b.ultimo_mensaje?.creado_en ?? "";
              return fechaB.localeCompare(fechaA);
            }),
        );
      } catch (error) {
        console.error("Error fijando/desfijando chat:", error);
      }
    },
    [],
  );

  const toggleNotificacionesChat = useCallback(
    async (idConversacion: number, activas: boolean) => {
      try {
        await chatService.configurarNotificaciones(idConversacion, activas);
        setConversaciones((prev) =>
          prev.map((c) =>
            c.id === idConversacion
              ? { ...c, notificaciones_activas: activas }
              : c,
          ),
        );
      } catch (error) {
        console.error("Error configurando notificaciones:", error);
      }
    },
    [],
  );

  const cambiarPermisoChatAdmin = useCallback(
    async (idEmpleado: number, permitido: boolean) => {
      try {
        await chatService.cambiarPermisoChatAdmin(idEmpleado, permitido);

        if (idEmpleado === userId) {
          setPermisoChatAdminLocal(permitido);
          const authUserStr = localStorage.getItem("authUser");
          if (authUserStr) {
            try {
              const authUser = JSON.parse(authUserStr);
              authUser.permiso_chat_admin = permitido;
              localStorage.setItem("authUser", JSON.stringify(authUser));
              window.dispatchEvent(new Event("majo:session-change"));
            } catch (e) {
              console.error("Error actualizando authUser:", e);
            }
          }
        }

        await cargarConversaciones();
      } catch (error) {
        console.error("Error cambiando permiso de chat admin:", error);
        throw error;
      }
    },
    [userId, cargarConversaciones],
  );

  const editarGrupo = useCallback(
    async (
      idConversacion: number,
      data: { nombre?: string; url_avatar?: string },
    ) => {
      try {
        await chatService.editarGrupo(idConversacion, data);
        setConversaciones((prev) =>
          prev.map((c) =>
            c.id === idConversacion
              ? {
                  ...c,
                  nombre: data.nombre ?? c.nombre,
                  url_avatar: data.url_avatar ?? c.url_avatar,
                }
              : c,
          ),
        );
        setConversacionActiva((prev) =>
          prev && prev.id === idConversacion
            ? {
                ...prev,
                nombre: data.nombre ?? prev.nombre,
                url_avatar: data.url_avatar ?? prev.url_avatar,
              }
            : prev,
        );
      } catch (error) {
        console.error("Error editando grupo:", error);
        throw error;
      }
    },
    [],
  );

  const agregarMiembrosGrupo = useCallback(
    async (idConversacion: number, participantes: number[]) => {
      try {
        await chatService.agregarMiembrosGrupo(idConversacion, participantes);
        const actualizarParticipantes = (c: Conversacion) =>
          c.id === idConversacion
            ? {
                ...c,
                participantes: [
                  ...new Set([...c.participantes, ...participantes]),
                ],
              }
            : c;
        setConversaciones((prev) => prev.map(actualizarParticipantes));
        // ✅ El modal de configuración del grupo lee de conversacionActiva,
        // no de la lista - sin esto el miembro agregado no aparecía hasta
        // cerrar y volver a abrir la conversación (#chat-agregar-miembros).
        setConversacionActiva((prev) =>
          prev ? actualizarParticipantes(prev) : prev,
        );
      } catch (error) {
        console.error("Error agregando miembros al grupo:", error);
        throw error;
      }
    },
    [],
  );

  const expulsarMiembroGrupo = useCallback(
    async (idConversacion: number, idMiembro: number) => {
      try {
        await chatService.expulsarMiembroGrupo(idConversacion, idMiembro);
        const quitarParticipante = (c: Conversacion) =>
          c.id === idConversacion
            ? {
                ...c,
                participantes: c.participantes.filter((p) => p !== idMiembro),
              }
            : c;
        setConversaciones((prev) => prev.map(quitarParticipante));
        setConversacionActiva((prev) =>
          prev ? quitarParticipante(prev) : prev,
        );
      } catch (error) {
        console.error("Error expulsando miembro del grupo:", error);
        throw error;
      }
    },
    [],
  );

  const otorgarAdminGrupo = useCallback(
    async (idConversacion: number, idMiembro: number, otorgar: boolean) => {
      try {
        await chatService.otorgarAdminGrupo(idConversacion, idMiembro, otorgar);
        const actualizarAdmins = (c: Conversacion) => {
          if (c.id !== idConversacion) return c;
          const admins = c.admins_grupo ?? [];
          return {
            ...c,
            admins_grupo: otorgar
              ? [...new Set([...admins, idMiembro])]
              : admins.filter((id) => id !== idMiembro),
          };
        };
        setConversaciones((prev) => prev.map(actualizarAdmins));
        setConversacionActiva((prev) =>
          prev ? actualizarAdmins(prev) : prev,
        );
      } catch (error) {
        console.error("Error cambiando permisos de admin del grupo:", error);
        throw error;
      }
    },
    [],
  );

  const salirDelGrupo = useCallback(async (idConversacion: number) => {
    try {
      await chatService.salirDelGrupo(idConversacion);
      setConversaciones((prev) => prev.filter((c) => c.id !== idConversacion));
      setConversacionActiva((prev) =>
        prev && prev.id === idConversacion ? null : prev,
      );
      setMensajes((prev) => (prev.length > 0 ? [] : prev));
    } catch (error) {
      console.error("Error saliendo del grupo:", error);
      throw error;
    }
  }, []);

  const eliminarGrupoDefinitivamente = useCallback(
    async (idConversacion: number) => {
      try {
        await chatService.eliminarGrupoDefinitivamente(idConversacion);
        setConversaciones((prev) =>
          prev.filter((c) => c.id !== idConversacion),
        );
        setConversacionActiva((prev) =>
          prev && prev.id === idConversacion ? null : prev,
        );
        setMensajes((prev) => (prev.length > 0 ? [] : prev));
      } catch (error) {
        console.error("Error eliminando el grupo:", error);
        throw error;
      }
    },
    [],
  );

  useEffect(() => {
    cargarConversaciones();
    verificarAdmin();
    solicitarPermisoNotificaciones();
  }, [cargarConversaciones, verificarAdmin, solicitarPermisoNotificaciones]);

  return {
    conversaciones,
    mensajes,
    conversacionActiva,
    cargando,
    cargandoMensajes,
    esAdmin,
    tienePermisoAdmin: permisoChatAdminLocal,
    usuariosEscribiendo,
    usuariosEnLinea,
    ultimasConexiones,
    userId,
    seleccionarConversacion,
    cargarMasMensajes,
    enviarMensaje,
    reenviarMensaje,
    editarMensaje,
    borrarMensaje,
    fijarMensaje,
    toggleReaccion,
    crearConversacion,
    eliminarConversacion,
    notificarEscribiendo,
    cargarConversaciones,
    toggleFijarChat,
    toggleNotificacionesChat,
    cambiarPermisoChatAdmin,
    editarGrupo,
    agregarMiembrosGrupo,
    expulsarMiembroGrupo,
    salirDelGrupo,
    eliminarGrupoDefinitivamente,
    otorgarAdminGrupo,
  };
}
