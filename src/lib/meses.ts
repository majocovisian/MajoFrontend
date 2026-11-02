export const MESES_NOMBRES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export const MESES_MINUSCULA = MESES_NOMBRES.map((m) => m.toLowerCase());

export const MESES_MAYUSCULA = MESES_NOMBRES.map((m) => m.toUpperCase());

export const MESES_OPCIONES = MESES_NOMBRES.map((label, i) => ({
  value: String(i + 1),
  label,
}));
