import { useMemo, useState, useEffect } from "react";
import { noticiasService } from "../services/noticiasService";
import type { Chiste, Noticia, ImportanciaNoticia } from "@/types/noticia.types";

export function useNoticias() {
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [jokes, setJokes] = useState<Chiste[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const cargarDatos = async () => {
    setIsLoading(true);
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
      setIsLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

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