"use client";

import { useRef, useState } from "react";

const GANANCIA_MICROFONO = 1.8;

// Chrome (y derivados) tienen un problema conocido al grabar el output de un
// MediaStreamAudioDestinationNode: si el MediaRecorder arranca apenas se
// conecta el grafo de Web Audio (highpass + gain + compressor), el pipeline
// todavía no terminó de "calentar" y los primeros ~150-300ms del audio
// grabado quedan en silencio. Dejarlo correr un rato antes de empezar a
// grabar evita ese hueco inicial.
const CALENTAMIENTO_MS = 250;

// Orden de preferencia: opus/webm es lo mejor soportado y más liviano, pero
// Safari/iOS no lo soporta - ahí cae a mp4 (AAC). El string vacío al final
// deja que el navegador elija su default en vez de que el constructor tire
// error por un mimeType no soportado.
const MIME_TYPES_PREFERIDOS = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
];

function elegirMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  return (
    MIME_TYPES_PREFERIDOS.find((tipo) => MediaRecorder.isTypeSupported(tipo)) ??
    ""
  );
}

export interface AudioGrabado {
  blob: Blob;
  url: string;
  size: number;
  /** mimeType real con el que se grabó (webm u mp4 según el navegador) - no
   * asumir siempre "audio/webm", en Safari va a ser "audio/mp4". */
  tipo: string;
}

interface UseAudioRecorderResult {
  grabando: boolean;
  /** Segundos transcurridos de la grabación en curso (0 si no está grabando). */
  duracionSegundos: number;
  iniciarGrabacion: () => Promise<void>;
  detenerGrabacion: () => void;
  cancelarGrabacion: () => void;
}

export function useAudioRecorder(
  onGrabacionLista: (audio: AudioGrabado) => void,
): UseAudioRecorderResult {
  const [grabando, setGrabando] = useState(false);
  const [duracionSegundos, setDuracionSegundos] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const detenerTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const limpiarRecursos = () => {
    detenerTimer();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close().catch(() => {});
    }
    audioContextRef.current = null;
  };

  const mensajeError = (err: unknown): string => {
    const nombre = err instanceof DOMException ? err.name : "";
    if (nombre === "NotAllowedError" || nombre === "PermissionDeniedError") {
      return "No se pudo acceder al micrófono: revisa los permisos del navegador para este sitio.";
    }
    if (nombre === "NotFoundError" || nombre === "DevicesNotFoundError") {
      return "No se encontró ningún micrófono conectado.";
    }
    return "No se pudo iniciar la grabación de audio. Inténtalo de nuevo.";
  };

  const iniciarGrabacion = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
          sampleRate: 48000,
        },
      });

      streamRef.current = stream;

      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }

      const source = audioContext.createMediaStreamSource(stream);

      const highpass = audioContext.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.value = 100;

      const gainNode = audioContext.createGain();
      gainNode.gain.value = GANANCIA_MICROFONO;

      const compressor = audioContext.createDynamicsCompressor();
      compressor.threshold.value = -24;
      compressor.knee.value = 30;
      compressor.ratio.value = 12;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.25;

      const destination = audioContext.createMediaStreamDestination();

      source.connect(highpass);
      highpass.connect(gainNode);
      gainNode.connect(compressor);
      compressor.connect(destination);

      // Dejamos correr el grafo un rato antes de empezar a grabar (ver
      // CALENTAMIENTO_MS) para no capturar el hueco de silencio inicial.
      await new Promise((resolve) => setTimeout(resolve, CALENTAMIENTO_MS));

      const mimeType = elegirMimeType();
      const mediaRecorder = new MediaRecorder(destination.stream, {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: 128000,
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const tipoFinal = mediaRecorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type: tipoFinal });
        limpiarRecursos();
        // Grabación descartada a medio camino (cancelarGrabacion) o sin
        // audio real capturado: no tiene sentido devolver un adjunto vacío.
        if (blob.size === 0) return;
        const url = URL.createObjectURL(blob);
        onGrabacionLista({ blob, url, size: blob.size, tipo: tipoFinal });
      };

      mediaRecorder.start();
      setGrabando(true);
      setDuracionSegundos(0);
      timerRef.current = setInterval(() => {
        setDuracionSegundos((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error al grabar: ", err);
      limpiarRecursos();
      setGrabando(false);
      alert(mensajeError(err));
    }
  };

  const detenerGrabacion = () => {
    mediaRecorderRef.current?.stop();
    setGrabando(false);
  };

  const cancelarGrabacion = () => {
    if (mediaRecorderRef.current && grabando) {
      mediaRecorderRef.current.ondataavailable = null;
      // onstop sigue activo a propósito: limpia recursos (stream/context/
      // timer) igual que un stop normal, y como no hay chunks grabados
      // (los tiramos arriba) blob.size da 0 y no llega a onGrabacionLista.
      audioChunksRef.current = [];
      mediaRecorderRef.current.stop();
      setGrabando(false);
    }
  };

  return {
    grabando,
    duracionSegundos,
    iniciarGrabacion,
    detenerGrabacion,
    cancelarGrabacion,
  };
}
