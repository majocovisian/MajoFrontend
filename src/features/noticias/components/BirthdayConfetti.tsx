"use client";
import * as React from "react";

interface ConfettiPiece {
    emoji: string;
    dx: number;
    dy: number;
    delay: number;
}

const LEFT_CONFETTI: ConfettiPiece[] = [
    { emoji: "🎉", dx: -150, dy: -35, delay: 0 },
    { emoji: "🎊", dx: -170, dy: 25, delay: 0.5 },
    { emoji: "🎂", dx: -130, dy: 42, delay: 1 },
    { emoji: "🥳", dx: -160, dy: -15, delay: 1.5 },
    { emoji: "🎈", dx: -140, dy: 10, delay: 2 },
    { emoji: "🧁", dx: -155, dy: -45, delay: 2.5 },
];

const RIGHT_CONFETTI: ConfettiPiece[] = [
    { emoji: "🎉", dx: 150, dy: -30, delay: 0.25 },
    { emoji: "🍰", dx: 170, dy: 28, delay: 0.75 },
    { emoji: "🎊", dx: 130, dy: -42, delay: 1.25 },
    { emoji: "✨", dx: 160, dy: 15, delay: 1.75 },
    { emoji: "🎁", dx: 140, dy: -12, delay: 2.25 },
    { emoji: "🥂", dx: 155, dy: 40, delay: 2.75 },
];

const ALL_CONFETTI = [...LEFT_CONFETTI, ...RIGHT_CONFETTI];

interface BirthdayConfettiProps {
    /** Multiplica la distancia de vuelo (usar >1 en tarjetas más grandes). */
    scale?: number;
    /** Clase de tamaño de fuente para los emojis (Tailwind). */
    emojiClassName?: string;
}

/**
 * Emojis de confeti/torta que entran desde afuera de la tarjeta hacia el
 * centro (pasan detrás del texto, ya que llevan z-index 0) y se desvanecen
 * ahí. Pensado para superponerse sobre la fila del cumpleañero de hoy.
 */
export function BirthdayConfetti({ scale = 1, emojiClassName = "text-base" }: BirthdayConfettiProps) {
    return (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-visible">
            {ALL_CONFETTI.map((c, i) => (
                <span
                    key={i}
                    className={`confetti-fly absolute left-1/2 top-1/2 select-none ${emojiClassName}`}
                    style={{
                        "--dx": `${c.dx * scale}px`,
                        "--dy": `${c.dy * scale}px`,
                        animationDelay: `${c.delay}s`,
                    } as React.CSSProperties}
                >
                    {c.emoji}
                </span>
            ))}
        </div>
    );
}
