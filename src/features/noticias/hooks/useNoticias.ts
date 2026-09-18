import { useMemo, useState, useEffect, useCallback } from "react";
import { noticiasService } from "../services/noticiasService";
import type { Chiste, Noticia, ImportanciaNoticia } from "@/types/noticia.types";
import { getSocketNotificaciones, offReconnect } from "@/lib/socket";

export function useNoticias() {
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [jokes, setJokes] = useState<Chiste[]>([]);
  const [miChistePendiente, setMiChistePendiente] = useState<Chiste | null>(null);
  const [solicitudes, setSolicitudes] = useState<Chiste[]>([]);
  const [solicitudesCount, setSolicitudesCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  const cargarDatos = useCallback(async () => {
    try {
      const [noticiasData, chistesRes] = await Promise.all([
        noticiasService.getNoticias(),
        noticiasService.getChistes(),
      ]);
      setNoticias(noticiasData);
      setJokes(chistesRes.chistes || []);
      setMiChistePendiente(chistesRes.miChistePendiente || null);
      setSolicitudesCount(chistesRes.solicitudesPendientesCount || 0);
    } catch (error) {
      console.error("Error al cargar datos de noticias:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();

    const socket = getSocketNotificaciones(cargarDatos);
    if (socket) {
      const onChisteCreado = () => {
        cargarDatos();
      };
      const onChisteEstadoCambiado = () => {
        cargarDatos();
      };
      const onChisteReaccionado = (payload: { id?: string; id_chiste?: string; likes: number; dislikes: number }) => {
        const targetId = payload.id || payload.id_chiste;
        if (!targetId) return;

        setJokes((prev) =>
          prev.map((joke) =>
            String(joke.id) === String(targetId)
              ? {
                  ...joke,
                  likes: payload.likes,
                  dislikes: payload.dislikes,
                }
              : joke
          )
        );
      };
      const onChisteComentarioCreado = (payload: { id_chiste: string }) => {
        setJokes((prev) =>
          prev.map((joke) =>
            String(joke.id) === String(payload.id_chiste)
              ? {
                  ...joke,
                  cantComentarios: (joke.cantComentarios || 0) + 1,
                }
              : joke
          )
        );
      };
      const onChisteEliminado = (payload: { id: string }) => {
        setJokes((prev) => prev.filter((joke) => String(joke.id) !== String(payload.id)));
        cargarDatos();
      };

      socket.on("chiste_creado", onChisteCreado);
      socket.on("chiste_estado_cambiado", onChisteEstadoCambiado);
      socket.on("chiste_reaccionado", onChisteReaccionado);
      socket.on("chiste_comentario_creado", onChisteComentarioCreado);
      socket.on("chiste_eliminado", onChisteEliminado);

      return () => {
        socket.off("chiste_creado", onChisteCreado);
        socket.off("chiste_estado_cambiado", onChisteEstadoCambiado);
        socket.off("chiste_reaccionado", onChisteReaccionado);
        socket.off("chiste_comentario_creado", onChisteComentarioCreado);
        socket.off("chiste_eliminado", onChisteEliminado);
        offReconnect("notificaciones", cargarDatos);
      };
    }
  }, [cargarDatos]);

  const cargarSolicitudes = async () => {
    try {
      const res = await noticiasService.getSolicitudesChistes();
      setSolicitudes(res.solicitudes || []);
      setSolicitudesCount(res.total || 0);
    } catch (error) {
      console.error("Error al cargar solicitudes:", error);
    }
  };

  const handlePostJoke = async (text: string) => {
    try {
      await noticiasService.postChiste(text);
      await cargarDatos();
    } catch (error) {
      console.error("Error al publicar chiste:", error);
    }
  };

  const handleCancelMyJoke = async (id: number | string) => {
    try {
      await noticiasService.cancelarChistePropio(id);
      setMiChistePendiente(null);
      await cargarDatos();
    } catch (error) {
      console.error("Error al cancelar chiste:", error);
    }
  };

  const approveJoke = async (id: number | string) => {
    try {
      await noticiasService.cambiarEstadoChiste(id, "aprobado");
      setSolicitudes((prev) => prev.filter((s) => String(s.id) !== String(id)));
      await cargarDatos();
    } catch (error) {
      console.error("Error al aprobar chiste:", error);
    }
  };

  const rejectJoke = async (id: number | string) => {
    try {
      await noticiasService.cambiarEstadoChiste(id, "rechazado");
      setSolicitudes((prev) => prev.filter((s) => String(s.id) !== String(id)));
      await cargarDatos();
    } catch (error) {
      console.error("Error al rechazar chiste:", error);
    }
  };

  const handleReaction = async (id: number | string, tipo: "like" | "dislike") => {
    try {
      const updated = await noticiasService.reaccionarChiste(id, tipo);
      const nuevaReaccion = updated.miReaccion !== undefined ? updated.miReaccion : (updated as any).tipo;
      setJokes((prev) =>
        prev.map((joke) =>
          String(joke.id) === String(id)
            ? {
                ...joke,
                likes: updated.likes,
                dislikes: updated.dislikes,
                miReaccion: nuevaReaccion,
              }
            : joke
        )
      );
    } catch (error) {
      console.error("Error al reaccionar:", error);
    }
  };

  const handleHideJoke = async (id: number | string) => {
    try {
      await noticiasService.cambiarEstadoChiste(id, "oculto");
      await cargarDatos();
    } catch (error) {
      console.error("Error al ocultar chiste:", error);
    }
  };

  const handleUnhideJoke = async (id: number | string) => {
    try {
      await noticiasService.cambiarEstadoChiste(id, "aprobado");
      await cargarDatos();
    } catch (error) {
      console.error("Error al desocultar chiste:", error);
    }
  };

  const handleDeleteNoticia = async (id: number | string) => {
    try {
      await noticiasService.deleteNoticia(id);
      setNoticias((prev) => prev.filter((n) => n.id !== id));
    } catch (error) {
      console.error("Error al eliminar noticia:", error);
    }
  };

  const addNoticia = async (noticia: Omit<Noticia, "id" | "createdAt">) => {
    try {
      setIsLoading(true);
      await noticiasService.saveNoticia(noticia);
      await cargarDatos();
    } catch (error) {
      console.error("Error al crear la noticia:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateNoticia = async (noticia: Noticia) => {
    try {
      setIsLoading(true);
      await noticiasService.saveNoticia(noticia);
      await cargarDatos();
    } catch (error) {
      console.error("Error al actualizar la noticia:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteJoke = async (id: number | string) => {
    if (!confirm("¿Deseas eliminar este chiste de la base de datos?")) return;
    try {
      await noticiasService.deleteChiste(id);
      setJokes((prev) => prev.filter((joke) => String(joke.id) !== String(id)));
    } catch (error) {
      console.error("Error al eliminar chiste:", error);
    }
  };

  return {
    noticias,
    jokes,
    miChistePendiente,
    solicitudes,
    solicitudesCount,
    isLoading,
    cargarSolicitudes,
    handlePostJoke,
    handleCancelMyJoke,
    approveJoke,
    rejectJoke,
    handleReaction,
    handleHideJoke,
    handleUnhideJoke,
    handleDeleteNoticia,
    addNoticia,
    updateNoticia,
    handleDeleteJoke,
  };
}