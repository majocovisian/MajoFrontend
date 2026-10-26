const ZONA_PERU = "America/Lima";

export function fechaPeruKey(fecha: string | number | Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_PERU }).format(
    new Date(fecha),
  );
}
