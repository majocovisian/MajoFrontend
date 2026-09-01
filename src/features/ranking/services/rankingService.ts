import { api } from "@/lib/axios";
import { getAvatarUrl, getInitials } from "@/lib/media";
import { EntradaRanking, MetricasRanking, TipoRanking } from "@/types/ranking.types";
import type { LayoutRole } from "@/features/layout/types/layout.types";

interface RankingScope {
  role?: LayoutRole;
  userId?: number;
}

interface EmpleadoCatalogo {
  id: number;
  name: string;
  type?: string;
  role?: string;
  photo?: string;
  apellidos?: string;
}

interface AsesorVentaResumen {
  id_empleado?: number | string;
  id?: number | string;
  nombre?: string;
  ventas_count?: number | string;
  total?: number | string;
}

const toNumber = (value: unknown): number => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

const unwrapResponse = <T>(response: unknown): T => {
  if (Array.isArray(response)) return response as T;
  if (response && typeof response === "object") {
    const payload = response as { data?: unknown };
    if (payload.data !== undefined) return payload.data as T;
  }
  return response as T;
};

const toId = (value: unknown): string => String(value ?? "");

const isAsesor = (employee?: EmpleadoCatalogo): boolean => {
  const candidates = [employee?.role, employee?.type, employee?.name];
  return candidates.some((value) => {
    const normalized = String(value ?? "").trim().toLowerCase();
    return (
      normalized.includes("asesor") ||
      normalized.includes("advisor") ||
      normalized.includes("sales") ||
      normalized.includes("venta") ||
      normalized.includes("vendedor")
    );
  });
};

async function getEmployeeDirectory(): Promise<Map<string, EmpleadoCatalogo>> {
  try {
    const response = await api.get("/estadisticas/empleados");
    const rows = (unwrapResponse<any[]>(response) ?? []) as any[];
    const map = new Map<string, EmpleadoCatalogo>();

    for (const item of rows) {
      const rawId = item?.id ?? item?.id_empleado ?? item?.empleadoId;
      const id = toId(rawId);
      if (!id) continue;

      const nombre = `${item?.name ?? item?.nombres ?? ""} ${item?.apellidos ?? ""}`.trim();
      const roleName = item?.role ?? item?.rol?.nombre ?? item?.cargo ?? "Ventas";
      const typeName = item?.type ?? item?.tipo_empleado?.nombre ?? item?.tipo ?? "Asesor";
      const photoUrl = item?.photo ?? item?.url_foto_perfil ?? item?.foto_perfil ?? item?.usuario_detalle?.url_foto_perfil ?? "";

      map.set(id, {
        id: Number(rawId ?? 0),
        name: nombre || item?.usuarioRed || item?.usuario || "Empleado",
        type: typeName,
        role: roleName,
        photo: photoUrl,
        apellidos: item?.apellidos ?? "",
      });
    }

    return map;
  } catch {
    return new Map();
  }
}

function buildEntry(
  id: number,
  nombre: string,
  area: string,
  tipoEmpleado: string,
  valor: number,
  formato: "porcentaje" | "ventas",
  photo?: string,
  cargo?: string,
  detalle?: string,
): EntradaRanking {
  const textValue = formato === "porcentaje" ? `${valor}%` : `${valor} ventas`;

  return {
    pos: 0,
    empleadoId: id,
    nombre,
    valor: textValue,
    area,
    pct: Math.min(100, Math.max(0, valor)),
    avatar: getInitials(nombre),
    tipoEmpleado,
    avatarUrl: getAvatarUrl(photo) ?? undefined,
    cargo: cargo ?? area,
    detalle,
  };
}

async function getVentasRanking(scope?: RankingScope): Promise<EntradaRanking[]> {
  const employeeDirectory = await getEmployeeDirectory();
  const allEmployees = Array.from(employeeDirectory.values());
  const advisorEmployees = allEmployees.filter((employee) => isAsesor(employee));

  let asesorData: AsesorVentaResumen[] = [];

  try {
    const response = await api.get("/comisiones/todas");
    const payload = unwrapResponse<any>(response);
    asesorData = Array.isArray(payload?.asesores)
      ? payload.asesores
      : Array.isArray(payload)
        ? payload
        : [];
  } catch {
    asesorData = [];
  }

  const salesByEmployee = new Map<string, number>();
  for (const item of asesorData) {
    const rawId = toId(item?.id_empleado ?? item?.id);
    if (!rawId) continue;
    const ventas = toNumber(item?.ventas_count ?? item?.total ?? 0);
    salesByEmployee.set(rawId, Math.max(salesByEmployee.get(rawId) ?? 0, ventas));
  }

  const visibleEmployees = advisorEmployees;

  const mapped = visibleEmployees.map((employee) => {
    const id = String(employee.id);
    const ventas = salesByEmployee.get(id) ?? 0;
    return buildEntry(
      employee.id,
      employee.name || "Empleado",
      employee.role || "Ventas",
      employee.type || "Empleado",
      ventas,
      "ventas",
      employee.photo,
      employee.role,
      undefined,
    );
  });

  const ordered = [...mapped].sort((a, b) => Number(b.valor.replace(/\D/g, "")) - Number(a.valor.replace(/\D/g, "")));
  if (ordered.length === 0) {
    return [];
  }

  const maxVentas = ordered[0]?.valor ? Number(ordered[0].valor.replace(/\D/g, "")) || 1 : 1;

  return ordered.map((entry, index) => ({
    ...entry,
    pos: index + 1,
    pct: Math.min(100, Math.round((Number(entry.valor.replace(/\D/g, "")) / maxVentas) * 100)),
  }));
}

async function getAsistenciaRanking(scope?: RankingScope): Promise<EntradaRanking[]> {
  const month = new Date();
  const monthCode = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  const employeeDirectory = await getEmployeeDirectory();

  let empleados: Array<{ id: number; nombres: string; apellidos: string; rol: string; tipo: string; }> = [];

  try {
    const response = await api.get("/estadisticas/empleados", { params: { estado: "activo" } });
    const rows = unwrapResponse<any[]>(response) ?? [];

    empleados = rows.map((row: any) => ({
      id: Number(row?.id_empleado ?? row?.id ?? 0),
      nombres: row?.nombres ?? "",
      apellidos: row?.apellidos ?? "",
      rol: row?.rol?.nombre ?? row?.role ?? "Empleado",
      tipo: row?.tipo_empleado?.nombre ?? row?.tipo ?? "Empleado",
    }));
  } catch {
    empleados = [];
  }

  const rows: EntradaRanking[] = [];

  for (const employee of empleados) {
    const id = Number(employee.id);
    if (!id) continue;

    try {
      const response = await api.get(`/estadisticas/mensual/${id}`, { params: { mes: monthCode } });
      const payload = unwrapResponse<any>(response) ?? {};
      const total = Number(payload.asistencia_total ?? payload?.kpis?.asistencias ?? 0);
      const puntuales = Number(payload.puntuales ?? payload?.kpis?.puntual ?? 0);
      const tardanzas = Number(payload.tardanzas ?? payload?.kpis?.tardanza ?? 0);
      const faltas = Number(payload.faltas ?? payload?.kpis?.falta ?? 0);
      const nombre = `${employee.nombres ?? ""} ${employee.apellidos ?? ""}`.trim() || employee.rol || "Empleado";
      const employeeMeta = employeeDirectory.get(String(id));

      const porcentaje = total > 0 ? Math.max(0, Math.min(100, Math.round((puntuales / total) * 100))) : 0;

      const detalle = `${puntuales} puntuales • ${tardanzas} tardanzas • ${faltas} faltas`;
      rows.push(
        buildEntry(
          id,
          nombre,
          employeeMeta?.role || employee.rol || "General",
          employeeMeta?.type || employee.tipo || "Empleado",
          porcentaje,
          "porcentaje",
          employeeMeta?.photo,
          employeeMeta?.role,
          detalle,
        ),
      );
    } catch {
      const nombre = `${employee.nombres ?? ""} ${employee.apellidos ?? ""}`.trim() || employee.rol || "Empleado";
      const employeeMeta = employeeDirectory.get(String(id));
      rows.push(
        buildEntry(
          id,
          nombre,
          employeeMeta?.role || employee.rol || "General",
          employeeMeta?.type || employee.tipo || "Empleado",
          0,
          "porcentaje",
          employeeMeta?.photo,
          employeeMeta?.role,
          `0 puntuales • 0 tardanzas • 0 faltas`,
        ),
      );
    }
  }

  return rows
    .sort((a, b) => Number(b.valor.replace(/\D/g, "")) - Number(a.valor.replace(/\D/g, "")))
    .map((entry, index) => ({ ...entry, pos: index + 1 }));
}

export const rankingService = {
  getRankingData: async (tipo: TipoRanking, scope?: RankingScope): Promise<EntradaRanking[]> => {
    const source = tipo === "ventas" ? await getVentasRanking(scope) : await getAsistenciaRanking(scope);
    return source.map((entry, index) => ({ ...entry, pos: index + 1 }));
  },

  getMetricasRanking: async (tipo: TipoRanking, scope?: RankingScope): Promise<MetricasRanking> => {
    const data = await rankingService.getRankingData(tipo, scope);

    if (tipo === "ventas") {
      const ventasTotales = data.reduce((sum, item) => sum + Number(item.valor.replace(/\D/g, "") || 0), 0);
      return {
        promedioAsistencia: `${Math.round(data.reduce((sum, item) => sum + item.pct, 0) / Math.max(data.length, 1))}%`,
        ventasTotales,
        metaMensual: Math.max(100, Math.ceil(ventasTotales * 1.2)),
      };
    }

    const promedio = Math.round(data.reduce((sum, item) => sum + item.pct, 0) / Math.max(data.length, 1));
    return {
      promedioAsistencia: `${promedio}%`,
      ventasTotales: 0,
      metaMensual: 100,
    };
  },
};
