import { useState, useEffect, useMemo } from "react";
import { noticiasService } from "../services/noticiasService";
import { Noticia, Chiste, BannerPrincipal } from "@/types/noticia.types";

export function useNoticias() {
  const [banner, setBanner] = useState<BannerPrincipal | null>(null);
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [jokes, setJokes] = useState<Chiste[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Simular carga inicial
    setBanner(noticiasService.getBannerPrincipal());
    setNoticias(noticiasService.getNoticias());
    setJokes(noticiasService.getChistes());
    
    const timer = setTimeout(() => setIsLoading(false), 500);
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    
    return () => {
      clearTimeout(timer);
      clearInterval(clock);
    };
  }, []);

  const handlePostJoke = (text: string, author: string, initials: string) => {
    const newJoke: Chiste = {
      id: Date.now(),
      author,
      initials,
      ago: "Ahora",
      text,
      likes: 0,
      dislikes: 0
    };
    setJokes([newJoke, ...jokes]);
    noticiasService.postChiste(newJoke);
  };

  const handleDeleteNoticia = (id: number) => {
    setNoticias(prev => prev.filter(n => n.id !== id));
    noticiasService.deleteNoticia(id);
  };

  return {
    banner,
    noticias,
    jokes,
    isLoading,
    currentTime,
    handlePostJoke,
    handleDeleteNoticia,
    setNoticias,
    setBanner
  };
}
