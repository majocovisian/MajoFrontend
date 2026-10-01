import { useMemo, useState, useEffect, useCallback } from "react";
import { getSocketNoticias, offReconnect } from "@/lib/socket";
import { noticiasService } from "../services/noticiasService";
import type { Chiste, Noticia, ImportanciaNoticia } from "@/types/noticia.types";

export function useNoticias() {
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [jokes, setJokes] = useState<Chiste[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const cargarDatos = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const [noticiasData, chistesData] = await Promise.all([
        noticiasService.getNoticias(),
        noticiasService.getChistes(),
      ]);
      setNoticias(noticiasData);
      setJokes(chistesData);
    } catch (error) {
      console.error("Error al cargar datos de noticias:", error);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // Tiempo real: cuando otro usuario crea/edita/elimina anuncios o chistes,
  // se recarga en silencio (sin skeleton) para no cerrar modales abiertas.
  const recargarSilencioso = useCallback(() => {
    void cargarDatos(true);
  }, []);

  useEffect(() => {
    const socket = getSocketNoticias(recargarSilencioso);
    if (!socket) return;
    socket.on("noticias:actualizado", recargarSilencioso);
    socket.on("chistes:actualizado", recargarSilencioso);
    return () => {
      socket.off("noticias:actualizado", recargarSilencioso);
      socket.off("chistes:actualizado", recargarSilencioso);
      offReconnect("noticias", recargarSilencioso);
    };
  }, [recargarSilencioso]);

  const publishedJokes = useMemo(
    () => jokes.filter((joke) => joke.estado === "aprobado"),
    [jokes]
  );

  const pendingJokes = useMemo(
    () => jokes.filter((joke) => joke.estado === "pendiente"),
    [jokes]
  );

  const handlePostJoke = async (text: string) => {
    try {
      await noticiasService.postChiste(text);
      await cargarDatos();
    } catch (error) {
      console.error("Error al publicar chiste:", error);
    }
  };

  const approveJoke = async (id: number) => {
    try {
      await noticiasService.cambiarEstadoChiste(id, "aprobado");
      await cargarDatos();
    } catch (error) {
      console.error("Error al aprobar chiste:", error);
    }
  };

  const rejectJoke = async (id: number) => {
    try {
      await noticiasService.cambiarEstadoChiste(id, "rechazado");
      await cargarDatos();
    } catch (error) {
      console.error("Error al rechazar chiste:", error);
    }
  };

  const handleDeleteNoticia = async (id: number) => {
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

  const handleDeleteJoke = async (id: number) => {
    if (!confirm("¿Deseas eliminar este chiste de la base de datos?")) return;
    try {
      await noticiasService.deleteChiste(id);
      setJokes((prev) => prev.filter((joke) => joke.id !== id));
    } catch (error) {
      console.error("Error al eliminar chiste:", error);
    }
  };

  return {
    noticias,
    jokes: publishedJokes,
    pendingJokes,
    isLoading,
    handlePostJoke,
    approveJoke,
    rejectJoke,
    handleDeleteNoticia,
    addNoticia,
    updateNoticia,
    handleDeleteJoke,
  };
}