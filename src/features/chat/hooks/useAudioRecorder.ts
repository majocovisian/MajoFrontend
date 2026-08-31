"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type RecorderStatus = "idle" | "requesting" | "recording";

/** Graba audio con MediaRecorder y devuelve un File listo para subir */
export function useAudioRecorder(maxSeconds = 60) {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const secondsRef = useRef(0);

  const cleanup = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(
    () => () => {
      if (recorderRef.current && recorderRef.current.state !== "inactive")
        recorderRef.current.stop();
      cleanup();
    },
    [cleanup],
  );

  const stop = useCallback(
    (): Promise<File | null> =>
      new Promise((resolve) => {
        const rec = recorderRef.current;
        if (!rec || rec.state === "inactive") {
          cleanup();
          setStatus("idle");
          setSeconds(0);
          resolve(null);
          return;
        }
        rec.onstop = () => {
          const blob = new Blob(chunksRef.current, {
            type: rec.mimeType || "audio/webm",
          });
          chunksRef.current = [];
          cleanup();
          setStatus("idle");
          setSeconds(0);
          secondsRef.current = 0;
          resolve(
            blob.size
              ? new File([blob], `audio_${Date.now()}.webm`, {
                  type: blob.type,
                })
              : null,
          );
        };
        rec.stop();
      }),
    [cleanup],
  );

  const start = useCallback(async () => {
    setError(null);
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError("Tu navegador no soporta grabación de audio");
      return;
    }
    setStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      recorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.start(250);
      setStatus("recording");
      secondsRef.current = 0;
      setSeconds(0);
      timerRef.current = window.setInterval(() => {
        secondsRef.current += 1;
        setSeconds(secondsRef.current);
        if (secondsRef.current >= maxSeconds) void stop();
      }, 1000);
    } catch {
      setError("Permiso de micrófono denegado");
      setStatus("idle");
      cleanup();
    }
  }, [maxSeconds, stop, cleanup]);

  return {
    status,
    seconds,
    error,
    start,
    stop,
    isRecording: status === "recording",
  };
}

export const formatRecTime = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
