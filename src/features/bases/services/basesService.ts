import { api } from "@/lib/axios";
import type { EstadoBase } from "../types/bases.types";

const extraer = <T>(res: unknown): T => ((res as { data?: T })?.data ?? res) as T;

export type RegistroAsignarDto = {
  numero: string;
  dni?: string;
  nombre?: string;
  fibra?: string;
  operador?: string;
  fecha_planificacion?: string;
  fecha_texto?: string;
  id_estado?: number;
  observaciones?: string;
  nombre_archivo?: string;
};

export type ResultadoAsignacion = {
  guardados: number;
  numeros_guardados: string[];
  por_asesor: { id_asesor: number; cantidad: number }[];
  omitidos: { numero: string; motivo: "ya-en-base" | "repetido" }[];
};

export type NumeroExistente = {
  numero: string;
  dni: string | null;
  nombre: string | null;
  asesor: string | null;
};

const TAMANO_LOTE_VERIFICACION = 5000;

export const basesService = {
  getEstados: async (): Promise<EstadoBase[]> => extraer(await api.get("/bases/estados")),

  verificarNumeros: async (numeros: string[]): Promise<NumeroExistente[]> => {
    const existentes: NumeroExistente[] = [];
    for (let i = 0; i < numeros.length; i += TAMANO_LOTE_VERIFICACION) {
      const lote = numeros.slice(i, i + TAMANO_LOTE_VERIFICACION);
      const res = extraer<{ existentes: NumeroExistente[] }>(await api.post("/bases/verificar-numeros", { numeros: lote }));
      existentes.push(...res.existentes);
    }
    return existentes;
  },

  asignar: async (asignaciones: { id_asesor: number; registros: RegistroAsignarDto[] }[]): Promise<ResultadoAsignacion> =>
    extraer(await api.post("/bases/asignar", { asignaciones })),
};

export function mensajeError(error: unknown, porDefecto: string) {
  const mensaje = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
  if (Array.isArray(mensaje)) return mensaje[0] ?? porDefecto;
  return mensaje || porDefecto;
}
