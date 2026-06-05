import { useMemo, useState, useEffect } from "react";
import { noticiasService } from "../services/noticiasService";
import type { BannerPrincipal, Chiste, FeriadoPublico, Noticia } from "@/types/noticia.types";

const bannedWords = ["groseria", "insulto", "ofensa"];

function reviewJoke(text: string) {
  const normalized = text.toLowerCase();
  const found = bannedWords.find((word) => normalized.includes(word));
  if (found) {
    return {
      estado: "Rechazado" as const,
      motivoRevision: `Contiene palabra no permitida: ${found}.`,
    };
  }
  return {
    estado: "Pendiente" as const,
    motivoRevision: "Pendiente de revisión por administración.",
  };
}

export function useNoticias() {
  const [banner, setBanner] = useState<BannerPrincipal>(() => noticiasService.getBannerPrincipal());
  const [noticias, setNoticias] = useState<Noticia[]>(() => noticiasService.getNoticias());
  const [jokes, setJokes] = useState<Chiste[]>(() => noticiasService.getChistes());
  const [feriados, setFeriados] = useState<FeriadoPublico[]>([]);
  const [isLoading] = useState(false);

  useEffect(() => {
    const year = new Date().getFullYear();
    noticiasService
      .getFeriadosEspana(year)
      .then(setFeriados)
      .catch(() => setFeriados([]));
  }, []);

  const publishedJokes = useMemo(() => jokes.filter((joke) => joke.estado === "Publicado"), [jokes]);
  const pendingJokes = useMemo(() => jokes.filter((joke) => joke.estado === "Pendiente"), [jokes]);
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

  const handlePostJoke = (text: string, author: string, initials: string, rolAutor: Chiste["rolAutor"] = "empleado") => {
    const review = rolAutor === "admin" ? { estado: "Publicado" as const } : reviewJoke(text);
    const newJoke: Chiste = {
      id: Date.now(),
      author,
      initials,
      ago: review.estado === "Publicado" ? "Ahora" : "Pendiente",
      text,
      likes: 0,
      dislikes: 0,
      rolAutor,
      ...review,
    };
    setJokes((prev) => [newJoke, ...prev]);
    noticiasService.postChiste(newJoke);
  };

  const approveJoke = (id: number) => {
    setJokes((prev) =>
      prev.map((joke) =>
        joke.id === id ? { ...joke, estado: "Publicado", ago: "Ahora", motivoRevision: undefined } : joke
      )
    );
  };

  const rejectJoke = (id: number) => {
    setJokes((prev) =>
      prev.map((joke) =>
        joke.id === id ? { ...joke, estado: "Rechazado", motivoRevision: "Rechazado por administración." } : joke
      )
    );
  };

  const sortNoticias = (items: Noticia[]) => {
    const importanceWeight = { Alta: 0, Media: 1, Baja: 2 };
    return [...items].sort((a, b) => a.posicion - b.posicion || importanceWeight[a.importancia] - importanceWeight[b.importancia]);
  };

  const handleDeleteNoticia = (id: number) => {
    setNoticias(prev => prev.filter(n => n.id !== id));
    noticiasService.deleteNoticia(id);
  };

  const addNoticia = (noticia: Omit<Noticia, "id" | "tipo" | "activa" | "createdAt">) => {
    setNoticias((prev) => sortNoticias([
      {
        id: Date.now(),
        ...noticia,
        tipo: "card",
        activa: true,
        tag: noticia.categoria,
        color: categorias.find((item) => item.value === noticia.categoria)?.color ?? "#004a99",
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]));
  };

  const updateNoticia = (noticia: Noticia) => {
    setNoticias((prev) => sortNoticias(prev.map((item) => (item.id === noticia.id ? noticia : item))));
    noticiasService.saveNoticia(noticia);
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
    handleDeleteNoticia,
    addNoticia,
    updateNoticia,
    setNoticias,
    setBanner,
  };
}
