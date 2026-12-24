import type { RegistroBase } from "../types/bases.types";

export const COLUMNAS_PLANTILLA = ["DNI", "NOMBRE", "NUMERO", "FIBRA", "FECHA", "OPERADOR"] as const;

type ColumnaPlantilla = (typeof COLUMNAS_PLANTILLA)[number];

export const EXTENSIONES_ACEPTADAS = [".xlsx", ".csv"];

export const TAMANO_MAXIMO_BYTES = 25 * 1024 * 1024;

const FILAS_POR_TANDA = 250;

export class CargaCanceladaError extends Error {
  constructor() {
    super("Carga cancelada");
  }
}

type OpcionesLectura = {
  signal: AbortSignal;
  onTotal: (total: number) => void;
  onProgreso: (leidos: number) => void;
};

function normalizarCabecera(valor: string) {
  return valor
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toUpperCase();
}

function valorCelda(valor: unknown): unknown {
  if (valor === null || valor === undefined) return null;
  if (valor instanceof Date) return valor;
  if (typeof valor === "object") {
    const objeto = valor as Record<string, unknown>;
    if (Array.isArray(objeto.richText)) {
      return (objeto.richText as { text: string }[]).map((parte) => parte.text).join("");
    }
    if ("result" in objeto) return valorCelda(objeto.result);
    if ("text" in objeto) return valorCelda(objeto.text);
    if ("error" in objeto) return null;
    return null;
  }
  return valor;
}

function aTexto(valor: unknown): string {
  const limpio = valorCelda(valor);
  if (limpio === null) return "";
  if (limpio instanceof Date) return limpio.toISOString();
  return String(limpio).replace(/\s+/g, " ").trim();
}

const FECHA_TEXTO = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/;

const dos = (n: number) => String(n).padStart(2, "0");

export function formatearFecha(fecha: Date | null, fechaTexto: string) {
  if (!fecha) return fechaTexto;
  const dia = `${dos(fecha.getUTCDate())}/${dos(fecha.getUTCMonth() + 1)}/${fecha.getUTCFullYear()}`;
  return fecha.getUTCHours() || fecha.getUTCMinutes()
    ? `${dia} ${dos(fecha.getUTCHours())}:${dos(fecha.getUTCMinutes())}`
    : dia;
}

export function aFecha(valor: unknown): { fecha: Date | null; fechaTexto: string } {
  const limpio = valorCelda(valor);
  if (limpio instanceof Date) {
    return Number.isNaN(limpio.getTime()) ? { fecha: null, fechaTexto: "" } : { fecha: limpio, fechaTexto: "" };
  }
  const texto = aTexto(limpio);
  const coincidencia = texto.match(FECHA_TEXTO);
  if (coincidencia) {
    const [, dia, mes, anio, hora = "0", minuto = "0", segundo = "0"] = coincidencia;
    const fecha = new Date(Date.UTC(Number(anio), Number(mes) - 1, Number(dia), Number(hora), Number(minuto), Number(segundo)));
    if (fecha.getUTCMonth() === Number(mes) - 1) return { fecha, fechaTexto: "" };
  }
  return { fecha: null, fechaTexto: texto };
}

function ubicarColumnas(cabeceras: unknown[]): Record<ColumnaPlantilla, number> {
  const indices = new Map<string, number>();
  cabeceras.forEach((cabecera, index) => {
    const nombre = normalizarCabecera(aTexto(cabecera));
    if (nombre && !indices.has(nombre)) indices.set(nombre, index);
  });

  const faltantes = COLUMNAS_PLANTILLA.filter((columna) => !indices.has(columna));
  if (faltantes.length > 0) {
    throw new Error(
      `El archivo no sigue la plantilla. Falta${faltantes.length > 1 ? "n" : ""} la${faltantes.length > 1 ? "s" : ""} columna${faltantes.length > 1 ? "s" : ""}: ${faltantes.join(", ")}.`,
    );
  }

  return Object.fromEntries(COLUMNAS_PLANTILLA.map((columna) => [columna, indices.get(columna)!])) as Record<
    ColumnaPlantilla,
    number
  >;
}

function separadorCsv(linea: string) {
  const puntoYComa = (linea.match(/;/g) ?? []).length;
  const comas = (linea.match(/,/g) ?? []).length;
  return puntoYComa >= comas ? ";" : ",";
}

function parsearCsv(texto: string): string[][] {
  const contenido = texto.replace(/^﻿/, "");
  const separador = separadorCsv(contenido.split(/\r?\n/, 1)[0] ?? "");
  const filas: string[][] = [];
  let fila: string[] = [];
  let campo = "";
  let entreComillas = false;

  for (let i = 0; i < contenido.length; i++) {
    const caracter = contenido[i];
    if (entreComillas) {
      if (caracter === '"' && contenido[i + 1] === '"') {
        campo += '"';
        i++;
      } else if (caracter === '"') {
        entreComillas = false;
      } else {
        campo += caracter;
      }
    } else if (caracter === '"') {
      entreComillas = true;
    } else if (caracter === separador) {
      fila.push(campo);
      campo = "";
    } else if (caracter === "\n" || caracter === "\r") {
      if (caracter === "\r" && contenido[i + 1] === "\n") i++;
      fila.push(campo);
      filas.push(fila);
      fila = [];
      campo = "";
    } else {
      campo += caracter;
    }
  }

  if (campo !== "" || fila.length > 0) {
    fila.push(campo);
    filas.push(fila);
  }

  return filas;
}

async function leerFilasXlsx(archivo: File): Promise<unknown[][]> {
  const ExcelJS = (await import("exceljs")).default;
  const libro = new ExcelJS.Workbook();
  await libro.xlsx.load(await archivo.arrayBuffer());
  const hoja = libro.worksheets[0];
  if (!hoja) throw new Error("El archivo no tiene hojas.");

  const filas: unknown[][] = [];
  hoja.eachRow({ includeEmpty: false }, (row) => {
    const valores = row.values as unknown[];
    filas.push(Array.isArray(valores) ? valores.slice(1) : []);
  });
  return filas;
}

const DURACION_MINIMA_MS = 1200;

const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function extensionDe(nombre: string) {
  const punto = nombre.lastIndexOf(".");
  return punto >= 0 ? nombre.slice(punto).toLowerCase() : "";
}

export function validarArchivo(archivo: File): string | null {
  if (!EXTENSIONES_ACEPTADAS.includes(extensionDe(archivo.name))) {
    return "Formato no compatible. Sube un archivo .xlsx o .csv.";
  }
  if (archivo.size > TAMANO_MAXIMO_BYTES) {
    return "El archivo supera el máximo de 25 MB.";
  }
  return null;
}

const leerFilas = async (archivo: File): Promise<unknown[][]> =>
  extensionDe(archivo.name) === ".csv" ? parsearCsv(await archivo.text()) : leerFilasXlsx(archivo);

export async function leerCabeceras(archivo: File): Promise<string[]> {
  const [cabecera = []] = await leerFilas(archivo);
  const nombres = Array.from(cabecera, aTexto).filter(Boolean);
  if (nombres.length === 0) throw new Error("La primera fila del archivo no tiene nombres de columnas.");
  return nombres;
}

export async function leerExcelBase(archivo: File, { signal, onTotal, onProgreso }: OpcionesLectura): Promise<RegistroBase[]> {
  const filas = await leerFilas(archivo);

  if (signal.aborted) throw new CargaCanceladaError();
  if (filas.length === 0) throw new Error("El archivo está vacío.");

  const columnas = ubicarColumnas(filas[0]);
  const datos = filas.slice(1);
  onTotal(datos.length);

  const tandas = Math.max(1, Math.ceil(datos.length / FILAS_POR_TANDA));
  const pausa = Math.min(300, Math.round(DURACION_MINIMA_MS / tandas));
  const registros: RegistroBase[] = [];
  for (let inicio = 0; inicio < datos.length; inicio += FILAS_POR_TANDA) {
    if (signal.aborted) throw new CargaCanceladaError();

    datos.slice(inicio, inicio + FILAS_POR_TANDA).forEach((fila) => {
      const dni = aTexto(fila[columnas.DNI]).toUpperCase();
      const nombre = aTexto(fila[columnas.NOMBRE]);
      const numero = aTexto(fila[columnas.NUMERO]);
      if (!dni && !nombre && !numero) return;

      const { fecha, fechaTexto } = aFecha(fila[columnas.FECHA]);
      registros.push({
        fila: registros.length + 1,
        dni,
        nombre,
        numero,
        fibra: aTexto(fila[columnas.FIBRA]).toUpperCase(),
        fecha,
        fechaTexto,
        operador: aTexto(fila[columnas.OPERADOR]),
        estado: null,
        observaciones: "",
        archivo: archivo.name,
      });
    });

    onProgreso(Math.min(inicio + FILAS_POR_TANDA, datos.length));
    await esperar(pausa);
  }

  if (registros.length === 0) throw new Error("El archivo no tiene registros con datos.");
  return registros;
}
