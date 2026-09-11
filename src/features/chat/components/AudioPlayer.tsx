"use client";

import { useState, useRef, useEffect } from "react";
import { Play, Pause, Mic } from "lucide-react";
import { getAvatarUrl } from "@/lib/media";
import { BACKEND_URL } from "@/lib/config"; // ✅ NUEVO: Importamos la URL centralizada

// ✅ Función simplificada usando BACKEND_URL (sin hardcodeo)
const getFullUrl = (path?: string) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${BACKEND_URL}${path}`;
};

export function AudioPlayer({
  url,
  esPropio,
  fotoRemitente,
}: {
  url: string;
  esPropio: boolean;
  fotoRemitente?: string;
}) {
  const [reproduciendo, setReproduciendo] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [duracion, setDuracion] = useState(0);
  const [tiempoActual, setTiempoActual] = useState(0);
  const [waveform, setWaveform] = useState<number[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);

  const generarWaveform = async (audioUrl: string) => {
    try {
      const response = await fetch(getFullUrl(audioUrl));
      const arrayBuffer = await response.arrayBuffer();
      const audioContext = new AudioContext();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      const rawData = audioBuffer.getChannelData(0);
      const samples = 40;
      const blockSize = Math.floor(rawData.length / samples);
      const bars: number[] = [];
      for (let i = 0; i < samples; i++) {
        let sum = 0;
        for (let j = 0; j < blockSize; j++) {
          sum += Math.abs(rawData[i * blockSize + j]);
        }
        bars.push(sum / blockSize);
      }
      const max = Math.max(...bars);
      setWaveform(bars.map((b) => b / max));
      audioContext.close();
    } catch {
      setWaveform(Array.from({ length: 40 }, () => 0.3 + Math.random() * 0.7));
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoaded = () => {
      setDuracion(audio.duration);
      generarWaveform(url);
    };
    const onTimeUpdate = () => {
      setTiempoActual(audio.currentTime);
      setProgreso(
        audio.duration ? (audio.currentTime / audio.duration) * 100 : 0,
      );
    };
    const onEnded = () => {
      setReproduciendo(false);
      setProgreso(0);
      setTiempoActual(0);
    };

    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    };
  }, [url]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (reproduciendo) audio.pause();
    else audio.play();
    setReproduciendo(!reproduciendo);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  // ✅ Colores heredados de la burbuja padre, sin fondo verde fijo
  const colorBoton = esPropio
    ? "bg-white/90 hover:bg-white text-[#004a99]"
    : "bg-[#004a99] hover:bg-[#003a7a] text-white dark:bg-blue-500 dark:hover:bg-blue-600";
  const colorBarraActiva = esPropio
    ? "bg-white"
    : "bg-[#004a99] dark:bg-blue-400";
  const colorBarraInactiva = esPropio
    ? "bg-white/30"
    : "bg-gray-300 dark:bg-gray-600";
  const colorTexto = esPropio
    ? "text-white/70"
    : "text-gray-500 dark:text-gray-400";
  const colorAvatarFallback = esPropio
    ? "bg-white/20"
    : "bg-gray-100 dark:bg-[#2a3942]";
  const colorMicFallback = esPropio
    ? "text-white"
    : "text-[#004a99] dark:text-blue-400";

  return (
    <div className="flex items-center gap-2 rounded-xl px-1 py-1 min-w-[220px] max-w-[280px]">
      <audio ref={audioRef} src={getFullUrl(url)} preload="metadata" />
      <button
        onClick={togglePlay}
        className={`shrink-0 w-8 h-8 flex items-center justify-center rounded-full transition-colors ${colorBoton}`}
      >
        {reproduciendo ? (
          <Pause className="w-4 h-4" />
        ) : (
          <Play className="w-4 h-4 ml-0.5" />
        )}
      </button>
      <div className="flex-1 flex flex-col gap-0.5">
        <div className="flex items-center gap-[2px] h-6">
          {waveform.map((h, i) => {
            const activo = (i / waveform.length) * 100 <= progreso;
            return (
              <div
                key={i}
                className={`w-[3px] rounded-full transition-colors ${activo ? colorBarraActiva : colorBarraInactiva}`}
                style={{ height: `${Math.max(h * 100, 15)}%` }}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between">
          <span className={`text-[10px] ${colorTexto}`}>
            {formatTime(tiempoActual)}
          </span>
          <span className={`text-[10px] ${colorTexto}`}>
            {formatTime(duracion)}
          </span>
        </div>
      </div>
      {fotoRemitente ? (
        <img
          src={getFullUrl(fotoRemitente)}
          alt=""
          className="w-8 h-8 rounded-full object-cover shrink-0"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              getAvatarUrl("/uploads/images/perfildefault.png") ?? "";
          }}
        />
      ) : (
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${colorAvatarFallback}`}
        >
          <Mic className={`w-3.5 h-3.5 ${colorMicFallback}`} />
        </div>
      )}
    </div>
  );
}