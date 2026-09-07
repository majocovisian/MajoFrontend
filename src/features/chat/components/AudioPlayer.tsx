"use client";

import { useState, useRef, useEffect } from "react";
import { Play, Pause, Mic } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";

const getFullUrl = (path?: string) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${API_URL}${path}`;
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

  return (
    <div
      className={`flex items-center gap-2 rounded-xl px-3 py-2 min-w-[220px] max-w-[280px] ${esPropio ? "bg-emerald-700 dark:bg-[#005c4b]" : "bg-white dark:bg-[#1f2c34] border border-slate-200 dark:border-transparent"}`}
    >
      <audio ref={audioRef} src={getFullUrl(url)} preload="metadata" />
      <button
        onClick={togglePlay}
        className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-[#06cf9c] hover:bg-[#05b389] transition-colors"
      >
        {reproduciendo ? (
          <Pause className="w-4 h-4 text-slate-900 dark:text-[#111b21]" />
        ) : (
          <Play className="w-4 h-4 text-slate-900 dark:text-[#111b21] ml-0.5" />
        )}
      </button>
      <div className="flex-1 flex flex-col gap-0.5">
        <div className="flex items-center gap-[2px] h-6">
          {waveform.map((h, i) => {
            const activo = (i / waveform.length) * 100 <= progreso;
            return (
              <div
                key={i}
                className={`w-[3px] rounded-full transition-colors ${activo ? "bg-[#06cf9c]" : "bg-[#8696a0]/40"}`}
                style={{ height: `${Math.max(h * 100, 15)}%` }}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-slate-500 dark:text-[#8696a0]">
            {formatTime(tiempoActual)}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-[#8696a0]">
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
              "/uploads/images/perfildefault.png";
          }}
        />
      ) : (
        <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-[#2a3942] flex items-center justify-center shrink-0">
          <Mic className="w-3.5 h-3.5 text-[#06cf9c]" />
        </div>
      )}
    </div>
  );
}
