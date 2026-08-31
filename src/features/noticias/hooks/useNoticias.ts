import { useMemo, useState, useEffect } from "react";
import { noticiasService } from "../services/noticiasService";
import type { BannerPrincipal, Chiste, FeriadoPublico, Noticia } from "@/types/noticia.types";

export function useNoticias() {
  const [banner, setBanner] = useState<BannerPrincipal>(() => noticiasService.getBannerPrincipal());
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [jokes, setJokes] = useState<Chiste[]>([]);
  const [feriados, setFeriados] = useState<FeriadoPublico[]>([]);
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
    const year = new Date().getFullYear();
    noticiasService.getFeriadosEspana(year).then(setFeriados).catch(() => setFeriados([]));
  }, []);

  const publishedJokes = useMemo(
    () => jokes.filter((joke) => joke.estado === "aprobado"),
    [jokes]
  );

  const pendingJokes = useMemo(
    () => jokes.filter((joke) => joke.estado === "pendiente"),
    [jokes]
  );

  const categorias = useMemo(() => noticiasService.getCategorias(), []);
  const eliteDia = useMemo(() => noticiasService.getEliteDia(), []);

  const holidayInfo = useMemo(() => {
    const today = new Date();
    const todayIso = today.toISOString().slice(0, 10);
    const todayHoliday = feriados.find((holiday) => holiday.date === todayIso);
    const nextHoliday = feriados.find((holiday) => holiday.date >= todayIso);
    const formatHolidayDate = (date?: string) => {
      if (!date) return "Nager.Date API";
      return new Intl.DateTimeFormat("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(new Date(`${date}T12:00:00`));
    };
    return { todayHoliday, nextHoliday, formatHolidayDate };
  }, [feriados]);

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

  // --- NUEVO: Eliminar chiste individual de la BD ---
  const handleDeleteJoke = async (id: number) => {
    if (!confirm("¿Deseas eliminar este chiste de la base de datos?")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/noticias/chistes/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (response.ok) {
        setJokes((prev) => prev.filter((joke) => joke.id !== id));
      }
    } catch (error) {
      console.error("Error al eliminar chiste:", error);
    }
  };

  // --- NUEVO: Eliminar todos los chistes (Reinicio mensual) ---
  const handleDeleteAllJokes = async () => {
    if (!confirm("¿Estás seguro de vaciar todos los chistes? Esto reiniciará la sección para el nuevo mes.")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/noticias/chistes/todos/borrar`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (response.ok) {
        setJokes([]);
      }
    } catch (error) {
      console.error("Error al vaciar los chistes:", error);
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

  const addNoticia = async (noticia: Omit<Noticia, "id" | "tipo" | "activa" | "createdAt">) => {
    try {
      setIsLoading(true);
      await noticiasService.saveNoticia(noticia);
      await cargarDatos();
    } catch (error) {
      console.error("Error al crear la noticia:", error);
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
    } finally {
      setIsLoading(false);
    }
  };

  return {
    banner,
    noticias,
    jokes: publishedJokes,
    pendingJokes,
    categorias,
    eliteDia,
    holidayInfo,
    isLoading,
    handlePostJoke,
    approveJoke,
    rejectJoke,
    handleDeleteJoke,      
    handleDeleteAllJokes,  
    handleDeleteNoticia,
    addNoticia,
    updateNoticia,
    setBanner,
  };
}