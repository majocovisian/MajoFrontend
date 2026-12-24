import { descargarBlob, nombreConExtension, TIPO_XLSX } from "@/features/bases/lib/exportarExcelBase";
import { leerCabeceras } from "@/features/bases/lib/leerExcelBase";
import { CATALOGOS_META } from "@/features/formularios-rrhh/services/formulariosService";
import { nuevoIdColumna, type ColumnaTabla } from "../services/tablasService";

export const MAXIMO_COLUMNAS = 40;

export const CATALOGOS_COLUMNA = CATALOGOS_META.filter((c) => c.key !== "roles");

export const claveNombre = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const singular = (texto: string) => claveNombre(texto).replace(/e?s$/, "");

function columnaDesdeCabecera(nombre: string): ColumnaTabla {
  const base = { id: nuevoIdColumna(), nombre: nombre.slice(0, 60) };
  if (/observ|coment|nota/.test(claveNombre(nombre))) return { ...base, tipo: "comentario" };
  const catalogo = CATALOGOS_COLUMNA.find((c) => singular(c.label) === singular(nombre));
  return catalogo ? { ...base, tipo: "seleccion", catalogo: catalogo.key } : { ...base, tipo: "texto" };
}

/** Columnas del Excel que aún no están en la plantilla. */
export async function columnasDesdeExcel(archivo: File, existentes: ColumnaTabla[]) {
  const usadas = new Set(existentes.map((c) => claveNombre(c.nombre)));
  const nuevas = (await leerCabeceras(archivo)).filter((nombre) => {
    const clave = claveNombre(nombre.slice(0, 60));
    if (usadas.has(clave)) return false;
    usadas.add(clave);
    return true;
  });
  if (nuevas.length === 0) throw new Error("El archivo no tiene columnas nuevas para agregar.");
  if (existentes.length + nuevas.length > MAXIMO_COLUMNAS) {
    throw new Error(`El archivo tiene ${nuevas.length} columnas nuevas y el máximo por tabla es ${MAXIMO_COLUMNAS}.`);
  }
  return nuevas.map(columnaDesdeCabecera);
}

export async function descargarPlantilla(nombre: string, columnas: ColumnaTabla[]) {
  const ExcelJS = (await import("exceljs")).default;
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet("Plantilla", { views: [{ state: "frozen", ySplit: 1 }] });
  hoja.columns = columnas.map((c) => ({ header: c.nombre, width: Math.max(16, c.nombre.length + 4) }));
  const cabecera = hoja.getRow(1);
  cabecera.font = { bold: true, color: { argb: "FFFFFFFF" } };
  cabecera.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0A2A8C" } };
  const buffer = await libro.xlsx.writeBuffer();
  descargarBlob(new Blob([buffer], { type: TIPO_XLSX }), nombreConExtension(nombre || "plantilla"));
}
