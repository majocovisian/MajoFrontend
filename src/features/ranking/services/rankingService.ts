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
  area?: string;
  campana?: { nombre?: string };
  photo?: string;
  apellidos?: string;
}

interface AsesorVentaResumen {
  id_empleado?: number | string;
  id?: number | string;
  nombre?: string;
  ventas_count?: number | string;
  total?: number | string;
  area?: string;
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
  const candidates = [employee?.role, employee?.type];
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
      const areaName =
        item?.area ??
        item?.campana?.nombre ??
        item?.department ??
        item?.departamento?.nombre ??
        item?.usuario?.area ??
        item?.usuario?.department ??
        item?.usuario_detalle?.area ??
        "General";
      const typeName = item?.type ?? item?.tipo_empleado?.nombre ?? item?.tipo ?? "Asesor";
      const photoUrl = item?.photo ?? item?.url_foto_perfil ?? item?.foto_perfil ?? item?.usuario_detalle?.url_foto_perfil ?? "";

      map.set(id, {
        id: Number(rawId ?? 0),
        name: nombre || item?.usuarioRed || item?.usuario || "Empleado",
        type: typeName,
        role: roleName,
        area: areaName,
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
  const pct = Math.min(100, Math.max(0, valor));

  return {
    pos: 0,
    empleadoId: id,
    nombre,
    valor: textValue,
    cargo: cargo ?? "Empleado",
    area,
    puntuales: 0,
    tardanzas: 0,
    faltas: 0,
    porcentajeAsistencia: pct,
    diasLaborables: 0,
    pct,
    avatar: getInitials(nombre),
    tipoEmpleado,
    avatarUrl: getAvatarUrl(photo) ?? undefined,
    detalle: detalle ?? "0 PUNTUALES • 0 TARDANZAS • 0 FALTAS",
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
  const areaByEmployee = new Map<string, string>();
  for (const item of asesorData) {
    const rawId = toId(item?.id_empleado ?? item?.id);
    if (!rawId) continue;
    const ventas = toNumber(item?.ventas_count ?? item?.total ?? 0);
    salesByEmployee.set(rawId, Math.max(salesByEmployee.get(rawId) ?? 0, ventas));
    if (item.area) areaByEmployee.set(rawId, item.area);
  }

  const visibleEmployees = advisorEmployees;

  const mapped = visibleEmployees.map((employee) => {
    const id = String(employee.id);
    const ventas = salesByEmployee.get(id) ?? 0;
    return buildEntry(
      employee.id,
      employee.name || "Empleado",
      areaByEmployee.get(id) || employee.area || "General",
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
  try {
    const response = await api.get("/estadisticas/ranking-asistencia");
    const rows = unwrapResponse<any[]>(response) ?? [];

    return rows
      .map((row: any, index: number) => {
        const attendanceStats = row?.attendance?.stats ?? row?.stats ?? {};
        const puntuales = Number(
          row?.totalPuntuales ??
            attendanceStats?.totalPuntuales ??
            row?.puntuales ??
            attendanceStats?.puntuales ??
            0,
        );
        const tardanzas = Number(
          row?.totalTardanzas ??
            attendanceStats?.totalTardanzas ??
            row?.tardanzas ??
            attendanceStats?.tardanzas ??
            0,
        );
        const faltas = Number(
          row?.totalFaltas ??
            attendanceStats?.totalFaltas ??
            row?.faltas ??
            attendanceStats?.faltas ??
            0,
        );

        let porcentajeBase: number | undefined;
        if (typeof row?.porcentajeAsistencia === "number") {
          porcentajeBase = row.porcentajeAsistencia;
        } else if (typeof attendanceStats?.porcentajeAsistencia === "number") {
          porcentajeBase = attendanceStats.porcentajeAsistencia;
        } else if (typeof row?.pct === "number") {
          porcentajeBase = row.pct;
        } else {
          const diasLaborables = Number(
            row?.diasLaborables ?? attendanceStats?.diasLaborables ?? 0,
          );
          porcentajeBase =
            diasLaborables > 0 ? ((puntuales + tardanzas) / diasLaborables) * 100 : 0;
        }

        const porcentaje = Number.isFinite(porcentajeBase)
          ? Number(porcentajeBase)
          : 0;
        const detalle =
          row?.detalle ??
          `${puntuales} PUNTUALES • ${tardanzas} TARDANZAS • ${faltas} FALTAS`;
        const photoValue =
          row?.foto ??
          row?.photo ??
          row?.avatarUrl ??
          row?.url_foto_perfil ??
          row?.user?.photo ??
          row?.user?.foto ??
          null;
        const avatarUrl = getAvatarUrl(photoValue) ?? undefined;
        const cargo =
          row?.cargo ??
          row?.role ??
          row?.user?.role ??
          row?.rol?.nombre ??
          "Empleado";
        const area =
          row?.area ??
          row?.department ??
          row?.user?.department ??
          row?.user?.area ??
          row?.tipo_empleado?.nombre ??
          row?.campana?.nombre ??
          "General";

        return {
          pos: index + 1,
          empleadoId: Number(row?.idEmpleado ?? row?.id_empleado ?? row?.empleadoId ?? 0),
          nombre: row?.nombre ?? "Empleado",
          cargo,
          area,
          puntuales,
          tardanzas,
          faltas,
          porcentajeAsistencia: porcentaje,
          diasLaborables: Number(row?.diasLaborables ?? attendanceStats?.diasLaborables ?? 0),
          valor: `${Math.round(porcentaje)}%`,
          pct: Math.max(0, Math.min(100, Math.round(porcentaje))),
          avatar: getInitials(row?.nombre ?? "Empleado"),
          tipoEmpleado: area,
          detalle,
          avatarUrl,
        };
      })
      .sort((a, b) => Number(b.pct) - Number(a.pct));
  } catch {
    return [];
  }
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
