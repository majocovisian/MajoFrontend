"use client";

import { useRef, useState } from "react";

const GANANCIA_MICROFONO = 1.8;

export interface AudioGrabado {
  blob: Blob;
  url: string;
  size: number;
}

interface UseAudioRecorderResult {
  grabando: boolean;
  iniciarGrabacion: () => Promise<void>;
  detenerGrabacion: () => void;
  cancelarGrabacion: () => void;
}

export function useAudioRecorder(
  onGrabacionLista: (audio: AudioGrabado) => void,
): UseAudioRecorderResult {
  const [grabando, setGrabando] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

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

      const mediaRecorder = new MediaRecorder(destination.stream, {
        mimeType: "audio/webm;codecs=opus",
        audioBitsPerSecond: 128000,
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        onGrabacionLista({ blob, url, size: blob.size });
        stream.getTracks().forEach((t) => t.stop());
        audioContext.close();
      };

      mediaRecorder.start();
      setGrabando(true);
    } catch (err) {
      console.error("Error al grabar: ", err);
    }
  };

  const detenerGrabacion = () => {
    mediaRecorderRef.current?.stop();
    setGrabando(false);
  };

  const cancelarGrabacion = () => {
    if (mediaRecorderRef.current && grabando) {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioContextRef.current?.close();
      setGrabando(false);
    }
  };

  return { grabando, iniciarGrabacion, detenerGrabacion, cancelarGrabacion };
}
