let audioInstance: HTMLAudioElement | null = null;
let unlocked = false;

function getAudio(): HTMLAudioElement {
  if (!audioInstance) {
    audioInstance = new Audio("/sounds/notification.mp3");
    audioInstance.volume = 0.5;
  }
  return audioInstance;
}

function unlockAudio() {
  if (unlocked || typeof window === "undefined") return;
  const audio = getAudio();
  const prevVolume = audio.volume;
  audio.volume = 0;
  audio
    .play()
    .then(() => {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = prevVolume;
      unlocked = true;
    })
    .catch(() => {
      audio.volume = prevVolume;
    });
}

if (typeof window !== "undefined") {
  const events: (keyof WindowEventMap)[] = ["click", "keydown", "touchstart"];
  const handler = () => {
    unlockAudio();
    events.forEach((ev) => window.removeEventListener(ev, handler));
  };
  events.forEach((ev) => window.addEventListener(ev, handler, { once: true }));
}

export function playNotificationSound(kind: "mensaje" | "alerta" = "mensaje") {
  if (typeof window === "undefined") return;

  try {
    const audioInstance = getAudio();

    audioInstance.currentTime = 0;

    const playPromise = audioInstance.play();

    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        console.log(
          "🔇 Audio bloqueado por el navegador. Interactúa con la página para habilitar sonidos.",
        );
      });
    }
  } catch (error) {
    console.error("Error reproduciendo sonido:", error);
  }
}
