const ZONA_PERU = "America/Lima";

/**
 * Clave de fecha (YYYY-MM-DD) de un instante, siempre en hora de Perú -
 * sin depender del huso horario del navegador/servidor donde corra la app.
 * Única fuente de verdad para agrupar y etiquetar mensajes por día en el
 * chat (evita que el agrupado y la etiqueta calculen el día por separado
 * y se desincronicen cerca de la medianoche).
 */
export function fechaPeruKey(fecha: string | number | Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_PERU }).format(
    new Date(fecha),
  );
}
