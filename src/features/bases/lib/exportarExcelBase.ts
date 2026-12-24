import type { EstadoBase, RegistroBase } from "../types/bases.types";
import { argb, textoSobre } from "./coloresEstado";

export const TIPO_XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

type ManejadorArchivo = {
  name: string;
  createWritable: () => Promise<{ write: (datos: Blob) => Promise<void>; close: () => Promise<void> }>;
};

type VentanaConSelector = Window & {
  showSaveFilePicker?: (opciones: {
    suggestedName?: string;
    startIn?: string;
    types?: { description: string; accept: Record<string, string[]> }[];
  }) => Promise<ManejadorArchivo>;
};

export type DestinoArchivo = ManejadorArchivo;

export const puedeElegirUbicacion = () =>
  typeof window !== "undefined" && typeof (window as VentanaConSelector).showSaveFilePicker === "function";

export function nombreConExtension(nombre: string) {
  const limpio = nombre
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\.xlsx$/i, "");
  return `${limpio || "base"}.xlsx`;
}

export function nombrePorDefecto() {
  const hoy = new Date();
  const dos = (n: number) => String(n).padStart(2, "0");
  return `BASE_${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;
}

export async function elegirUbicacion(nombre: string): Promise<DestinoArchivo | null> {
  const selector = (window as VentanaConSelector).showSaveFilePicker;
  if (!selector) return null;
  try {
    return await selector({
      suggestedName: nombreConExtension(nombre),
      startIn: "downloads",
      types: [{ description: "Libro de Excel", accept: { [TIPO_XLSX]: [".xlsx"] } }],
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return null;
    throw e;
  }
}

const FILAS_CON_SELECT_MINIMAS = 500;

const SIN_ESTADO = "SIN ESTADO";

const FUENTE = { name: "Calibri", size: 11, bold: false };

async function generarLibro(registros: RegistroBase[], estados: EstadoBase[]): Promise<Blob> {
  const ExcelJS = (await import("exceljs")).default;
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet("Base");
  const hojaEstados = libro.addWorksheet("Estados", { state: "veryHidden" });
  const nombreEstado = new Map(estados.map((e) => [String(e.id), e.nombre.toUpperCase()]));

  hoja.columns = [
    { header: "ESTADO", key: "estado", width: 26, style: { font: FUENTE } },
    { header: "OBSERVACIONES", key: "observaciones", width: 40, style: { font: FUENTE } },
    { header: "DNI", key: "dni", width: 13, style: { font: FUENTE } },
    { header: "NOMBRE", key: "nombre", width: 36, style: { font: FUENTE } },
    { header: "NUMERO", key: "numero", width: 14, style: { font: FUENTE } },
    { header: "FIBRA", key: "fibra", width: 9, style: { font: FUENTE } },
    { header: "F. PLANIFICACION", key: "fecha", width: 20, style: { font: FUENTE } },
  ];

  registros.forEach((r) => {
    const fila = hoja.addRow({
      estado: r.estado ? (nombreEstado.get(r.estado) ?? SIN_ESTADO) : SIN_ESTADO,
      observaciones: r.observaciones,
      dni: r.dni,
      nombre: r.nombre,
      numero: /^\d+$/.test(r.numero) ? Number(r.numero) : r.numero,
      fibra: r.fibra,
      fecha: r.fecha ?? r.fechaTexto,
    });
    if (r.fecha) fila.getCell("fecha").numFmt = "dd/mm/yyyy hh:mm";
    fila.getCell("dni").numFmt = "@";
  });

  const ultimaFila = Math.max(registros.length + 1, FILAS_CON_SELECT_MINIMAS);
  const rangoEstado = `A2:A${ultimaFila}`;
  const opciones = [SIN_ESTADO, ...estados.map((e) => e.nombre.toUpperCase())];
  opciones.forEach((opcion, i) => (hojaEstados.getCell(`A${i + 1}`).value = opcion));

  (hoja as unknown as { dataValidations: { add: (rango: string, validacion: object) => void } }).dataValidations.add(
    rangoEstado,
    {
      type: "list",
      allowBlank: true,
      formulae: [`Estados!$A$1:$A$${opciones.length}`],
      showErrorMessage: true,
      errorStyle: "stop",
      errorTitle: "Estado no válido",
      error: "Elige un estado de la lista.",
    },
  );

  hoja.addConditionalFormatting({
    ref: `A2:G${ultimaFila}`,
    rules: estados.map((estado, i) => ({
      type: "expression" as const,
      priority: i + 1,
      formulae: [`$A2="${estado.nombre.toUpperCase().replace(/"/g, '""')}"`],
      style: {
        fill: { type: "pattern" as const, pattern: "solid" as const, bgColor: { argb: argb(estado.color) } },
        font: { bold: false, color: { argb: argb(textoSobre(estado.color)) } },
      },
    })),
  });

  const cabecera = hoja.getRow(1);
  cabecera.font = { ...FUENTE, color: { argb: "FFFFFFFF" } };
  cabecera.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0A2A8C" } };
  hoja.views = [{ state: "frozen", ySplit: 1 }];
  hoja.autoFilter = { from: "A1", to: "G1" };

  const buffer = await libro.xlsx.writeBuffer();
  return new Blob([buffer], { type: TIPO_XLSX });
}

export async function exportarExcelBase(
  registros: RegistroBase[],
  estados: EstadoBase[],
  nombre: string,
  destino: DestinoArchivo | null,
) {
  const blob = await generarLibro(registros, estados);

  if (destino) {
    const escritor = await destino.createWritable();
    await escritor.write(blob);
    await escritor.close();
    return destino.name;
  }

  const archivo = nombreConExtension(nombre);
  descargarBlob(blob, archivo);
  return archivo;
}

export function descargarBlob(blob: Blob, archivo: string) {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = archivo;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
