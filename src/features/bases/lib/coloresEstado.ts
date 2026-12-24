function componentes(hex: string) {
  const limpio = hex.replace("#", "");
  const valor = Number.parseInt(limpio.length === 6 ? limpio : "94A3B8", 16);
  return [(valor >> 16) & 255, (valor >> 8) & 255, valor & 255];
}

export function textoSobre(hex: string) {
  const [r, g, b] = componentes(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const luminancia = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminancia > 0.4 ? "#0F172A" : "#FFFFFF";
}

/** Tono suave para pintar una fila entera. La fila define --fondo-fila según el tema. */
export const fondoFila = (hex: string) => `color-mix(in oklab, ${hex} 32%, var(--fondo-fila))`;

export function argb(hex: string) {
  return `FF${hex.replace("#", "").toUpperCase()}`;
}
