import { api } from "@/lib/axios";
import type { Venta, VentaAsesor, VentaComentario, VentaEstadoCatalogo } from "@/types/venta.types";
import type { VentasFiltrosState } from "../constants/ventas.constants";

const extraer = <T>(res: unknown): T => ((res as { data?: T })?.data ?? res) as T;

type RegistroApi = {
  id: number;
  dni: string | null;
  nombre: string | null;
  numero: string;
  fibra: string | null;
  operador: string | null;
  fecha_planificacion: string | null;
  fecha_texto: string | null;
  nombre_archivo: string | null;
  asignado_en: string;
  actualizado_en: string | null;
  estado: VentaEstadoCatalogo | null;
  enviado: boolean;
  seguimiento: number | null;
  asesor: { id: number; nombre: string };
  ultimo_comentario: string | null;
  total_comentarios: number;
};

export type ComentarioApi = {
  id: number;
  texto: string;
  creado_en: string;
  autor: string;
  rol: string | null;
};

export type FiltrosVentas = {
  page: number;
  limit: number;
  search?: string;
  filtros?: VentasFiltrosState;
  porCambios?: boolean;
  ids?: number[];
  conFormulario?: boolean;
};

export type OpcionesFiltroVentas = {
  supervisores: { id: number; nombre: string; asesores: number[] }[];
  asesores: { id: number; nombre: string; cargo: string | null; activo: boolean }[];
};

const DESFASE_LIMA_HORAS = 5;

function inicioDelDia(fecha: string, diasExtra = 0) {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia + diasExtra, DESFASE_LIMA_HORAS)).toISOString();
}

function paramsFiltros(f?: VentasFiltrosState) {
  if (!f) return {};
  const id = (valor: string) => (valor && valor !== "todos" ? Number(valor) : undefined);
  return {
    desde: f.fechaInicio ? inicioDelDia(f.fechaInicio) : undefined,
    hasta: f.fechaFin ? inicioDelDia(f.fechaFin, 1) : undefined,
    id_supervisor: id(f.supervisor),
    id_asesor: id(f.agente),
    seguimiento: f.estado && f.estado !== "todos" ? f.estado : undefined,
  };
}

const fechaComentario = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function aVenta(r: RegistroApi): Venta {
  return {
    id: r.id,
    dni: r.dni,
    cliente: r.nombre,
    numero: r.numero,
    fibra: r.fibra,
    operador: r.operador,
    fechaPlanificacion: r.fecha_planificacion ? new Date(r.fecha_planificacion) : null,
    fechaTexto: r.fecha_texto,
    archivo: r.nombre_archivo,
    asignadoEn: new Date(r.asignado_en),
    actualizadoEn: r.actualizado_en ? new Date(r.actualizado_en).getTime() : 0,
    idAsesor: r.asesor.id,
    asesor: r.asesor.nombre,
    estado: r.estado,
    enviado: r.enviado,
    seguimiento: r.seguimiento,
    ultimoComentario: r.ultimo_comentario,
    totalComentarios: r.total_comentarios,
  };
}

export function aComentario(c: ComentarioApi): VentaComentario {
  return {
    id: c.id,
    autor: c.autor,
    rol: c.rol,
    fecha: fechaComentario.format(new Date(c.creado_en)),
    texto: c.texto,
  };
}

export type EstadoCatalogo = {
  id: number;
  nombre: string;
  color: string;
  orden: number;
  activo: boolean;
  registros: number;
};

export type ResultadoReasignacionMasiva = {
  reasignados: number;
  ya_eran_del_asesor: number;
  no_encontrados: number;
  asesor: string;
};

export type OpcionFormulario = { id: number; nombre: string };

export type OpcionesFormulario = {
  supervisores: OpcionFormulario[];
  agentes: OpcionFormulario[];
  tipos_cliente: OpcionFormulario[];
  tipos_documento: OpcionFormulario[];
  entidades_bancarias: OpcionFormulario[];
  provincias: OpcionFormulario[];
};

export type DatosFormularioVenta = {
  id_supervisor: number;
  id_agente: number;
  id_estado?: number;
  seguimiento?: number | null;
  nombre_comercial: string;
  codigo_asesor: string;
  fecha_recupero: string;
  id_tipo_cliente: number;
  id_tipo_documento: number;
  nro_documento: string;
  nombre_cliente: string;
  fecha_nacimiento: string;
  operador_donante: string | null;
  email: string | null;
  movil_contacto: string;
  id_entidad_bancaria: number | null;
  cuenta: string | null;
  direccion: string;
  id_provincia: number;
  localidad: string;
  movil_contacto_2: string | null;
  cambio_titularidad_nombre: string | null;
};

export type FormularioVentaGuardado = Omit<DatosFormularioVenta, "id_estado" | "operador_donante"> & {
  supervisor: string;
  agente: string;
  tipo_cliente: string;
  tipo_documento: string;
  entidad_bancaria: string | null;
  provincia: string;
};

export type FormularioVentaRespuesta = {
  id: number;
  id_estado: number | null;
  base: { dni: string | null; nombre: string | null; numero: string; operador: string | null; id_asesor: number };
  formulario: FormularioVentaGuardado | null;
};

export const ventasService = {
  opcionesFormulario: async (): Promise<OpcionesFormulario> => extraer(await api.get("/bases/formulario/opciones")),

  obtenerFormulario: async (idRegistro: number): Promise<FormularioVentaRespuesta> =>
    extraer(await api.get(`/bases/registros/${idRegistro}/formulario`)),

  guardarFormulario: async (
    idRegistro: number,
    datos: DatosFormularioVenta,
  ): Promise<{ id: number; id_estado?: number; seguimiento: number | null; dni: string; nombre: string; numero: string; operador?: string | null }> =>
    extraer(await api.put(`/bases/registros/${idRegistro}/formulario`, datos)),

  cambiarSeguimiento: async (idRegistro: number, seguimiento: number | null): Promise<void> => {
    await api.patch(`/bases/registros/${idRegistro}/seguimiento`, { seguimiento });
  },

  diasPermitidos: async (idAsesor: number): Promise<string[]> => extraer(await api.get(`/bases/asesores/${idAsesor}/dias`)),

  guardarDiasPermitidos: async (idAsesor: number, fechas: string[]): Promise<string[]> =>
    extraer(await api.put(`/bases/asesores/${idAsesor}/dias`, { fechas })),

  ventasDesde: async (idAsesor: number): Promise<string | null> =>
    extraer<{ desde: string | null }>(await api.get(`/bases/asesores/${idAsesor}/ventas-desde`)).desde,

  guardarVentasDesde: async (idAsesor: number, desde: string | null): Promise<void> => {
    await api.put(`/bases/asesores/${idAsesor}/ventas-desde`, { desde });
  },

  catalogoEstados: async (): Promise<EstadoCatalogo[]> => extraer(await api.get("/bases/estados/catalogo")),

  crearEstado: async (datos: { nombre: string; color: string }): Promise<void> => {
    await api.post("/bases/estados", datos);
  },

  actualizarEstado: async (id: number, cambios: { nombre?: string; color?: string; activo?: boolean }): Promise<void> => {
    await api.patch(`/bases/estados/${id}`, cambios);
  },

  ordenarEstados: async (ids: number[]): Promise<void> => {
    await api.patch("/bases/estados/orden", { ids });
  },

  eliminarEstado: async (id: number): Promise<void> => {
    await api.delete(`/bases/estados/${id}`);
  },

  reasignarMasivo: async (ids: number[], idAsesor: number): Promise<ResultadoReasignacionMasiva> =>
    extraer(await api.patch("/bases/registros/reasignar", { ids, id_asesor: idAsesor })),

  listar: async ({ page, limit, search, filtros, porCambios, ids, conFormulario }: FiltrosVentas): Promise<{ ventas: Venta[]; total: number }> => {
    const res = extraer<{ total: number; registros: RegistroApi[] }>(
      await api.get("/bases/registros", {
        params: {
          page,
          limit,
          search: search || undefined,
          orden: porCambios ? "actualizado" : undefined,
          ids: ids?.join(","),
          con_formulario: conFormulario ? "si" : undefined,
          ...paramsFiltros(filtros),
        },
      }),
    );
    return { total: res.total, ventas: res.registros.map(aVenta) };
  },

  comentarios: async (idRegistro: number): Promise<VentaComentario[]> =>
    extraer<ComentarioApi[]>(await api.get(`/bases/registros/${idRegistro}/comentarios`)).map(aComentario),

  opcionesFiltro: async (): Promise<OpcionesFiltroVentas> => extraer(await api.get("/bases/filtros")),

  resumenAsesores: async (): Promise<VentaAsesor[]> =>
    extraer<{ id: number; nombre: string; cargo: string | null; activo: boolean; total_clientes: number }[]>(
      await api.get("/bases/asesores/resumen"),
    ).map((a) => ({ id: a.id, nombre: a.nombre, cargo: a.cargo, activo: a.activo, totalClientes: a.total_clientes })),

  editar: async (idRegistro: number, cambios: { id_estado: number | null; observacion?: string }): Promise<void> => {
    await api.patch(`/bases/registros/${idRegistro}`, cambios);
  },

  reasignar: async (idRegistro: number, idAsesor: number): Promise<{ asesor: string }> =>
    extraer(await api.patch(`/bases/registros/${idRegistro}/reasignar`, { id_asesor: idAsesor })),

  eliminar: async (idRegistro: number): Promise<void> => {
    await api.delete(`/bases/registros/${idRegistro}`);
  },

  comentar: async (idRegistro: number, texto: string): Promise<VentaComentario> =>
    aComentario(extraer<ComentarioApi>(await api.post(`/bases/registros/${idRegistro}/comentarios`, { texto }))),
};
