import type { RegistroBase } from "../types/bases.types";

export type MotivoRepetido = "en-archivo" | "ya-cargado" | "otro-dni" | "en-base" | "numero-invalido";

export type RegistroRepetido = {
  registro: RegistroBase;
  motivo: MotivoRepetido;
  coincidencia?: { fila?: number; dni?: string | null; asesor?: string | null };
};

export const PATRON_NUMERO = /^\d{6,15}$/;

export function normalizarNumero(numero: string) {
  const digitos = numero.replace(/\D/g, "");
  if (digitos.length === 13 && digitos.startsWith("0034")) return digitos.slice(4);
  if (digitos.length === 11 && digitos.startsWith("34")) return digitos.slice(2);
  return digitos;
}

export function separarInvalidos(registros: RegistroBase[]) {
  const validos: RegistroBase[] = [];
  const invalidos: RegistroRepetido[] = [];
  registros.forEach((registro) => {
    if (PATRON_NUMERO.test(registro.numero)) validos.push(registro);
    else invalidos.push({ registro, motivo: "numero-invalido" });
  });
  return { validos, invalidos };
}

export function detectarRepetidos(nuevos: RegistroBase[], existentes: RegistroBase[]): RegistroRepetido[] {
  const cargados = new Map<string, RegistroBase>();
  existentes.forEach((registro) => {
    const clave = normalizarNumero(registro.numero);
    if (clave && !cargados.has(clave)) cargados.set(clave, registro);
  });

  const vistos = new Map<string, RegistroBase>();
  const repetidos: RegistroRepetido[] = [];
  const otroDni = (a: RegistroBase, b: RegistroBase) => Boolean(a.dni && b.dni && a.dni !== b.dni);

  nuevos.forEach((registro) => {
    const clave = normalizarNumero(registro.numero);
    if (!clave) return;

    const previo = cargados.get(clave);
    if (previo) {
      repetidos.push({
        registro,
        coincidencia: { fila: previo.fila, dni: previo.dni },
        motivo: otroDni(previo, registro) ? "otro-dni" : "ya-cargado",
      });
      return;
    }

    const enArchivo = vistos.get(clave);
    if (enArchivo) {
      repetidos.push({
        registro,
        coincidencia: { fila: enArchivo.fila, dni: enArchivo.dni },
        motivo: otroDni(enArchivo, registro) ? "otro-dni" : "en-archivo",
      });
      return;
    }

    vistos.set(clave, registro);
  });

  return repetidos;
}
