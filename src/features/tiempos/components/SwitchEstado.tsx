"use client";

interface Props {
  activo: boolean;
  onChange: () => void;
}

export function SwitchEstado({ activo, onChange }: Props) {
  return (
    <button
      role="switch"
      aria-checked={activo}
      title={activo ? "Desactivar" : "Activar"}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${
        activo ? "bg-green-500" : "bg-slate-300 dark:bg-slate-700"
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 ${
          activo ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}
