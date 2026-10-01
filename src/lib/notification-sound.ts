// src/lib/notification-sound.ts

let audioInstance: HTMLAudioElement | null = null;
let unlocked = false;

function getAudio(): HTMLAudioElement {
  if (!audioInstance) {
    // La ruta es relativa a la carpeta public
    audioInstance = new Audio("/sounds/notification.mp3");
    audioInstance.volume = 0.5; // Volumen al 50% para no ser molesto
  }
  return audioInstance;
}

// 🔓 Desbloqueo de autoplay: los navegadores bloquean audio hasta que el
// usuario interactúa con la página. Con el primer click/tecla/touch,
// "cebamos" el audio (play + pause inmediato) para que cuando llegue
// una notificación real, el audio ya esté habilitado.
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
      // Se reintentará en la próxima interacción del usuario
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
    // 1. Reutilizar (o crear) la instancia de audio (Lazy Loading)
    const audioInstance = getAudio();

    // 2. Reiniciar el audio si ya estaba sonando (para mensajes rápidos)
    audioInstance.currentTime = 0;

    // 3. Intentar reproducir
    const playPromise = audioInstance.play();

    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        // Esto es normal la primera vez. El navegador bloquea el audio
        // hasta que el usuario hace clic en algo (política de Autoplay).
        console.log(
          "🔇 Audio bloqueado por el navegador. Interactúa con la página para habilitar sonidos.",
        );
      });
    }
  } catch (error) {
    console.error("Error reproduciendo sonido:", error);
  }
}
