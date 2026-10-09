"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { X } from "lucide-react";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { useCumpleanerosHoy } from "../hooks/useCumpleanerosHoy";
import { PartyHat } from "./PartyHat";

const FALLING_EMOJIS = ["🎉", "🎈", "🎂", "🎁", "✨", "🎊", "🥳", "🧁"];
const FALLING_COUNT = 28;

const ANIMATION_CSS = `
@keyframes birthday-fall {
  0% { transform: translate3d(0, -12vh, 0) rotate(0deg); opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { transform: translate3d(var(--sway, 0px), 112vh, 0) rotate(var(--spin, 360deg)); opacity: 0; }
}
@keyframes birthday-pop {
  0% { transform: scale(0.85); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}
.birthday-fall {
  animation-name: birthday-fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  animation-fill-mode: backwards;
  opacity: 0;
  will-change: transform;
}
.birthday-pop { animation: birthday-pop 0.35s ease-out both; }
@media (prefers-reduced-motion: reduce) {
  .birthday-fall { animation: none; opacity: 0; }
}
`;

function fechaLocalISO() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function leerStorage(storage: Storage, key: string) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function escribirStorage(storage: Storage, key: string, value: string) {
  try {
    storage.setItem(key, value);
  } catch {
    return;
  }
}

export function BirthdayTodayModal() {
  const { user } = useLayoutSession();
  const userId = user?.id ? String(user.id) : (user as any)?.id_empleado ? String((user as any).id_empleado) : "guest";
  const fecha = useMemo(fechaLocalISO, []);
  const ocultoKey = `majo:cumple-oculto:${fecha}:${userId}`;
  const vistoKey = `majo:cumple-visto:${fecha}:${userId}`;
  const fallbackOcultoKey = `majo:cumple-oculto:${fecha}`;
  const fallbackVistoKey = `majo:cumple-visto:${fecha}`;

  const [habilitado, setHabilitado] = useState(false);
  const [visible, setVisible] = useState(false);
  const [indice, setIndice] = useState(0);
  const [noMostrar, setNoMostrar] = useState(false);
  const [fotoFallida, setFotoFallida] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const oculto =
      leerStorage(window.localStorage, ocultoKey) === "1" ||
      leerStorage(window.localStorage, fallbackOcultoKey) === "1";
    const visto =
      leerStorage(window.sessionStorage, vistoKey) === "1" ||
      leerStorage(window.sessionStorage, fallbackVistoKey) === "1";
    setHabilitado(!oculto && !visto);
  }, [ocultoKey, vistoKey, fallbackOcultoKey, fallbackVistoKey]);

  const { cumpleaneros } = useCumpleanerosHoy(habilitado);

  useEffect(() => {
    if (habilitado && cumpleaneros.length > 0) setVisible(true);
  }, [habilitado, cumpleaneros.length]);

  const cerrar = useCallback(() => {
    escribirStorage(window.sessionStorage, vistoKey, "1");
    escribirStorage(window.sessionStorage, fallbackVistoKey, "1");
    if (noMostrar) {
      escribirStorage(window.localStorage, ocultoKey, "1");
      escribirStorage(window.localStorage, fallbackOcultoKey, "1");
    }
    setVisible(false);
  }, [vistoKey, fallbackVistoKey, ocultoKey, fallbackOcultoKey, noMostrar]);

  useEffect(() => {
    if (!visible) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        cerrar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visible, cerrar]);

  const piezas = useMemo(
    () =>
      Array.from({ length: FALLING_COUNT }, (_, i) => ({
        emoji: FALLING_EMOJIS[i % FALLING_EMOJIS.length],
        left: (i * 100) / FALLING_COUNT + ((i * 37) % 7),
        delay: ((i * 53) % 90) / 10,
        duration: 6 + ((i * 29) % 50) / 10,
        size: 18 + ((i * 17) % 18),
        sway: ((i * 41) % 120) - 60,
        spin: (i % 2 === 0 ? 1 : -1) * (240 + ((i * 13) % 240)),
      })),
    [],
  );

  if (!visible || cumpleaneros.length === 0) return null;

  const actual = cumpleaneros[Math.min(indice, cumpleaneros.length - 1)];
  const esPropio = userId !== "guest" && actual.id === userId;
  const hayVarios = cumpleaneros.length > 1;
  const esUltimo = indice >= cumpleaneros.length - 1;
  const mostrarFoto = actual.photo && !fotoFallida[actual.id];
  const iniciales =
    `${actual.nombre.charAt(0)}${actual.apellidos.charAt(0)}`.toUpperCase() || "?";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cumpleaños de hoy"
      onClick={cerrar}
      className="fixed inset-0 z-[300] flex items-center justify-center overflow-hidden bg-black/80 p-4 backdrop-blur-md cursor-pointer select-none"
    >
      <style>{ANIMATION_CSS}</style>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {piezas.map((p, i) => (
          <span
            key={i}
            className="birthday-fall absolute top-0 select-none"
            style={
              {
                left: `${p.left}%`,
                fontSize: `${p.size}px`,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
                "--sway": `${p.sway}px`,
                "--spin": `${p.spin}deg`,
              } as React.CSSProperties
            }
          >
            {p.emoji}
          </span>
        ))}
      </div>

      {/* Botón X superior derecho */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          cerrar();
        }}
        aria-label="Cerrar anuncio"
        title="Cerrar (Esc)"
        className="absolute right-5 top-5 z-[350] flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/25 text-white shadow-2xl backdrop-blur-md transition-all hover:scale-110 hover:bg-white/45 active:scale-95 cursor-pointer pointer-events-auto"
      >
        <X size={26} className="stroke-[2.5]" />
      </button>

      <div
        key={actual.id}
        onClick={(e) => e.stopPropagation()}
        className="birthday-pop relative z-10 flex w-full max-w-xl flex-col items-center text-center cursor-default"
      >
        <h2 className="mb-32 whitespace-nowrap text-[clamp(1.25rem,5.5vw,3rem)] font-black uppercase tracking-tight text-white drop-shadow-lg sm:mb-36">
          🥳 ¡Feliz cumpleaños! 🎂
        </h2>

        <div className="relative">
          <PartyHat className="absolute -top-[4.75rem] right-3 z-10 w-24 rotate-[18deg] drop-shadow-xl sm:-top-[5.75rem] sm:right-5 sm:w-28" />
          <div className="h-52 w-52 overflow-hidden rounded-full border-[6px] border-teal-300 bg-slate-800 shadow-[0_0_60px_rgba(45,212,191,0.45)] sm:h-64 sm:w-64">
            {mostrarFoto ? (
              <img
                src={actual.photo as string}
                alt={actual.nombreCompleto}
                className="h-full w-full object-cover"
                onError={() => setFotoFallida((prev) => ({ ...prev, [actual.id]: true }))}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-pink-500 to-purple-600 text-6xl font-black text-white">
                {iniciales}
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 space-y-2 px-2">
          {esPropio ? (
            <>
              <p className="text-2xl font-black text-white drop-shadow-lg sm:text-3xl">
                {actual.edad > 0
                  ? `¡Feliz cumpleaños, ${actual.nombre}! Hoy cumples ${actual.edad} años 🎉`
                  : `¡Feliz cumpleaños, ${actual.nombre}! 🎉`}
              </p>
              <p className="text-base font-semibold text-slate-200 sm:text-lg">
                Todo el equipo de Majo Covisian te desea un día increíble.
              </p>
            </>
          ) : (
            <>
              <p className="text-2xl font-black text-white drop-shadow-lg sm:text-3xl">
                {actual.edad > 0
                  ? `🎊 Celebremos los ${actual.edad} años de ${actual.nombreCompleto}`
                  : `🎊 Celebremos el cumpleaños de ${actual.nombreCompleto}`}
              </p>
              <p className="text-base font-semibold text-slate-200 sm:text-lg">
                Hoy es su cumpleaños, ¡no olvides felicitarle!
              </p>
            </>
          )}
        </div>

        {hayVarios && (
          <div className="mt-6 flex items-center gap-2">
            {cumpleaneros.map((c, i) => (
              <span
                key={c.id}
                className={`h-2.5 w-2.5 rounded-full transition-colors ${
                  i === indice ? "bg-white" : "bg-white/30"
                }`}
              />
            ))}
          </div>
        )}

        <label className="mt-6 flex cursor-pointer select-none items-center gap-2 text-sm font-semibold text-slate-300">
          <input
            type="checkbox"
            checked={noMostrar}
            onChange={(e) => setNoMostrar(e.target.checked)}
            className="h-4 w-4 cursor-pointer accent-teal-400"
          />
          No volver a mostrar hoy
        </label>

        <div className="mt-6 flex items-center gap-4">
          {hayVarios && (
            <>
              <button
                type="button"
                onClick={() => setIndice((i) => Math.max(0, i - 1))}
                disabled={indice === 0}
                className="rounded-full bg-white/15 px-6 py-2 text-sm font-bold text-white transition-colors hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white/15 cursor-pointer"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={() => setIndice((i) => Math.min(cumpleaneros.length - 1, i + 1))}
                disabled={esUltimo}
                className="rounded-full bg-white/15 px-6 py-2 text-sm font-bold text-white transition-colors hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white/15 cursor-pointer"
              >
                Siguiente
              </button>
            </>
          )}
          <button
            type="button"
            onClick={cerrar}
            className="rounded-full bg-gradient-to-r from-teal-400 to-emerald-500 px-8 py-2.5 text-sm font-black text-slate-950 shadow-lg shadow-teal-500/25 transition-all hover:scale-105 hover:from-teal-300 hover:to-emerald-400 active:scale-95 cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
