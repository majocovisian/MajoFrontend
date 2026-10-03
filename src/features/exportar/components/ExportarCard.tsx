// src/features/exportar/components/ExportarCard.tsx
"use client";
import * as React from "react";
import {
  FileSpreadsheet,
  Info,
  Calendar,
  TrendingUp,
  GraduationCap,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Empleado,
  exportarService,
} from "src/features/exportar/services/exportarService";
import { CustomSelect } from "@/features/exportar/components/CustomSelect";
import { CustomMultiSelect } from "@/features/exportar/components/CustomMultiSelect";

/* ═══════════ CONSTANTES ESTÁTICAS (se crean 1 sola vez) ═══════════ */

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const OPCIONES_ESTADO_EMPLEADO = [
  { value: "activo", label: "ACTIVOS" },
  { value: "inactivo", label: "NO ACTIVOS" },
  { value: "todos", label: "TODOS" },
];

const OPCIONES_ESTADOS_VENTA = [
  { value: "Firmado", label: "FIRMADO", color: "#F59E0B" },
  { value: "Cierre Completo", label: "CIERRE COMPLETO", color: "#10B981" },
  { value: "Cancelada", label: "CANCELADA", color: "#EF4444" },
];

const OPCIONES_MES = MESES.map((mes, idx) => ({
  value: (idx + 1).toString(),
  label: mes,
}));

const OPCIONES_ANIO = (() => {
  const y = new Date().getFullYear();
  return [y - 1, y, y + 1].map((anio) => ({
    value: anio.toString(),
    label: anio.toString(),
  }));
})();

const coincideEstado = (estadoEmp: string, filtro: EstadoEmpleado) =>
  filtro === "todos" || (filtro === "activo") === (estadoEmp === "activo");

const hoyStr = () => new Date().toISOString().split("T")[0];

type TipoReporte = "diario" | "mensual" | "ventas" | "practicantes";
type EstadoEmpleado = "activo" | "inactivo" | "todos";

interface Props {
  onExportDiario: (params: any) => void;
  onExportMensual: (params: any) => void;
  onExportVentas: (params: any) => void;
  onExportPracticantes: (params: any) => void; // ✅✅ NUEVO
  isExporting: boolean;
}

/* ═══════════ SUB-COMPONENTES LIGEROS (evitan duplicado) ═══════════ */

function TabButton({
  activo,
  onClick,
  children,
}: {
  activo: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-4 py-3 font-bold text-xs uppercase tracking-wide transition-all border-2 ${activo
          ? "bg-[#004a99] text-white shadow-sm border-[#004a99]"
          : "text-slate-600 hover:bg-slate-200 hover:border-slate-300 border-transparent dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:border-slate-600"
        }`}
    >
      {children}
    </button>
  );
}

function CampoFiltro({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-[10px] font-black uppercase text-slate-500 text-left dark:text-slate-300">
        {label}
      </Label>
      {children}
    </div>
  );
}

function ListaInfo({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex items-start gap-3 text-[11px] font-bold text-slate-500 leading-tight dark:text-slate-400"
        >
          <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-300 shrink-0 dark:bg-slate-600" />
          {item}
        </li>
      ))}
    </ul>
  );
}

/* ═══════════ INFO POR TIPO DE REPORTE ═══════════ */

const INFO_POR_TIPO: Record<
  TipoReporte,
  { icon: React.ReactNode; titulo: string; items: string[] }
> = {
  diario: {
    icon: <Info size={16} className="text-slate-400" />,
    titulo: "EXPORTACIÓN DIARIA",
    items: [
      "Descarga asistencia del día.",
      "Incluye horas de entrada, salida y descansos.",
      '"F" = sin registro.',
    ],
  },
  mensual: {
    icon: <Calendar size={16} className="text-slate-400" />,
    titulo: "EXPORTACIÓN MENSUAL",
    items: [
      "Registros día por día del mes.",
      "Incluye entrada, breaks, almuerzo y salida.",
      "Agrupado por empleado.",
    ],
  },
  ventas: {
    icon: <TrendingUp size={16} className="text-slate-400" />,
    titulo: "EXPORTACIÓN DE VENTAS",
    items: [
      "Empleado, fecha, cliente y DNI.",
      "Campaña y estado de venta.",
      "Sin monto (solo información).",
    ],
  },
  practicantes: {
    icon: <GraduationCap size={16} className="text-slate-400" />,
    titulo: "EXPORTACIÓN PRACTICANTES",
    items: [
      "Entrada, salida, break, almuerzo y baño por día.",
      "Horas trabajadas, debidas y extras del mes.",
      "Asistencias y ausencias (no 'faltas').",
    ],
  },
};

/* ═══════════ COMPONENTE PRINCIPAL (memo: no re-render por el reloj) ═══════════ */

export const ExportarCard = React.memo(function ExportarCard({
  onExportDiario,
  onExportMensual,
  onExportVentas,
  onExportPracticantes,
  isExporting,
}: Props) {
  const [empleados, setEmpleados] = React.useState<Empleado[]>([]);
  const [practicantes, setPracticantes] = React.useState<Empleado[]>([]);
  const [tipoReporte, setTipoReporte] = React.useState<TipoReporte>("diario");
  const [verPracticantes, setVerPracticantes] = React.useState(true);

  // ── Diario ─
  const [fechaDiario, setFechaDiario] = React.useState(hoyStr());
  const [estadoDiario, setEstadoDiario] = React.useState<EstadoEmpleado>("activo");

  // ── Mensual ──
  const [mesMensual, setMesMensual] = React.useState(new Date().getMonth() + 1);
  const [anioMensual, setAnioMensual] = React.useState(new Date().getFullYear());
  const [estadoEmpleadoMensual, setEstadoEmpleadoMensual] =
    React.useState<EstadoEmpleado>("activo");
  const [empleadosMensual, setEmpleadosMensual] = React.useState<string[]>([]);
  const [todosEmpleadosMensual, setTodosEmpleadosMensual] = React.useState(true);

  // ── Ventas ──
  const [periodoVentas, setPeriodoVentas] = React.useState<"dia" | "mes">("mes");
  const [fechaVentas, setFechaVentas] = React.useState(hoyStr());
  const [mesVentas, setMesVentas] = React.useState(new Date().getMonth() + 1);
  const [anioVentas, setAnioVentas] = React.useState(new Date().getFullYear());
  const [estadoEmpleadoVentas, setEstadoEmpleadoVentas] =
    React.useState<EstadoEmpleado>("activo");
  const [empleadosVentas, setEmpleadosVentas] = React.useState<string[]>([]);
  const [todosEmpleadosVentas, setTodosEmpleadosVentas] = React.useState(true);
  const [estadosVentas, setEstadosVentas] = React.useState<string[]>([]);

  // ── Practicantes ✅✅ ──
  const [mesPracticantes, setMesPracticantes] = React.useState(new Date().getMonth() + 1);
  const [anioPracticantes, setAnioPracticantes] = React.useState(new Date().getFullYear());
  const [practicantesSel, setPracticantesSel] = React.useState<string[]>([]);
  const [todosPracticantes, setTodosPracticantes] = React.useState(true);

  // ✅✅ Carga en PARALELO (1 round-trip) con cleanup anti-memory-leak
  React.useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const [listaEmpleados, listaPracticantes, permitidos] = await Promise.all([
          exportarService.getEmpleados(),
          exportarService.getPracticantes().catch(() => [] as Empleado[]),
          exportarService.getEmpleadosPermitidos().catch(() => null),
        ]);
        if (!activo) return;
        // Supervisor: solo sus empleados asignados
        const ok = permitidos?.ids ? new Set(permitidos.ids) : null;
        const filtrar = (l: Empleado[]) =>
          ok ? l.filter((e) => ok.has(String(e.id))) : l;
        // Supervisor: los reportes de empleados excluyen practicantes
        const idsPracticantes = new Set(listaPracticantes.map((p) => String(p.id)));
        setEmpleados(
          filtrar(listaEmpleados).filter(
            (e) => !ok || !idsPracticantes.has(String(e.id)),
          ),
        );
        setVerPracticantes(permitidos ? permitidos.tienePracticantes : true);
        setPracticantes(filtrar(listaPracticantes));
      } catch (error) {
        console.error("Error al cargar empleados:", error);
      }
    })();
    return () => {
      activo = false;
    };
  }, []);

  const opcionesEmpleadosMensual = React.useMemo(
    () =>
      empleados
        .filter((emp) => coincideEstado(emp.estado, estadoEmpleadoMensual))
        .map((emp) => ({ value: emp.id, label: emp.nombre })),
    [empleados, estadoEmpleadoMensual],
  );
  const opcionesEmpleadosVentas = React.useMemo(
    () =>
      empleados
        .filter((emp) => coincideEstado(emp.estado, estadoEmpleadoVentas))
        .map((emp) => ({ value: emp.id, label: emp.nombre })),
    [empleados, estadoEmpleadoVentas],
  );
  const opcionesPracticantes = React.useMemo(
    () => practicantes.map((p) => ({ value: p.id, label: p.nombre })),
    [practicantes],
  );

  const cambiarEstadoMensual = React.useCallback((v: string) => {
    setEstadoEmpleadoMensual(v as EstadoEmpleado);
    setEmpleadosMensual([]);
    setTodosEmpleadosMensual(true);
  }, []);
  const cambiarEstadoVentas = React.useCallback((v: string) => {
    setEstadoEmpleadoVentas(v as EstadoEmpleado);
    setEmpleadosVentas([]);
    setTodosEmpleadosVentas(true);
  }, []);

  const handleExport = React.useCallback(() => {
    if (tipoReporte === "diario") {
      onExportDiario({ fecha: fechaDiario, estado: estadoDiario });
    } else if (tipoReporte === "mensual") {
      onExportMensual({
        mes: mesMensual,
        anio: anioMensual,
        estado: estadoEmpleadoMensual,
        empleadosIds: todosEmpleadosMensual
          ? undefined
          : empleadosMensual.length > 0
            ? empleadosMensual
            : undefined,
      });
    } else if (tipoReporte === "ventas") {
      onExportVentas({
        tipoPeriodo: periodoVentas,
        fecha:
          periodoVentas === "dia"
            ? fechaVentas
            : `${anioVentas}-${String(mesVentas).padStart(2, "0")}`,
        empleadosIds: todosEmpleadosVentas
          ? undefined
          : empleadosVentas.length > 0
            ? empleadosVentas
            : undefined,
        estados: estadosVentas.length > 0 ? estadosVentas : undefined,
        estadoEmpleados: estadoEmpleadoVentas,
      });
    } else {
      onExportPracticantes({
        mes: mesPracticantes,
        anio: anioPracticantes,
        practicantesIds: todosPracticantes
          ? undefined
          : practicantesSel.length > 0
            ? practicantesSel
            : undefined,
      });
    }
  }, [
    tipoReporte,
    fechaDiario, estadoDiario,
    mesMensual, anioMensual, estadoEmpleadoMensual, todosEmpleadosMensual, empleadosMensual,
    periodoVentas, fechaVentas, mesVentas, anioVentas, estadoEmpleadoVentas,
    todosEmpleadosVentas, empleadosVentas, estadosVentas,
    mesPracticantes, anioPracticantes, todosPracticantes, practicantesSel,
    onExportDiario, onExportMensual, onExportVentas, onExportPracticantes,
  ]);

  const getTituloBoton = () => {
    switch (tipoReporte) {
      case "diario":
        return `DESCARGAR REPORTE DIARIO - ${fechaDiario}`;
      case "mensual":
        return `DESCARGAR REPORTE MENSUAL - ${MESES[mesMensual - 1]} ${anioMensual}`;
      case "practicantes":
        return `DESCARGAR REPORTE PRACTICANTES - ${MESES[mesPracticantes - 1]} ${anioPracticantes}`;
      default:
        return `DESCARGAR REPORTE DE VENTAS`;
    }
  };

  const info = INFO_POR_TIPO[tipoReporte];

  return (
    <Card className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 md:p-12 flex flex-col items-center text-center space-y-8 shrink-0 relative dark:bg-slate-900 dark:border-slate-800">
      <div className="space-y-4 pt-4">
        <h2 className="text-3xl md:text-4xl font-black text-[#004a99] uppercase tracking-tighter leading-none dark:text-white">
          EXPORTAR EXCEL
        </h2>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          {verPracticantes ? "Descargar reportes diarios, mensuales, de ventas y practicantes en Excel" : "Descargar reportes diarios, mensuales y de ventas en Excel"}
        </p>
      </div>

      {/* ── TABS (4) ── */}
      <div className="w-full max-w-5xl">
        <div className={`grid grid-cols-2 ${verPracticantes ? "md:grid-cols-4" : "md:grid-cols-3"} gap-2 bg-slate-100 rounded-xl p-1 dark:bg-slate-800`}>
          <TabButton activo={tipoReporte === "diario"} onClick={() => setTipoReporte("diario")}>
            REPORTE DIARIO
          </TabButton>
          <TabButton activo={tipoReporte === "mensual"} onClick={() => setTipoReporte("mensual")}>
            REPORTE MENSUAL
          </TabButton>
          <TabButton activo={tipoReporte === "ventas"} onClick={() => setTipoReporte("ventas")}>
            REPORTE MENSUAL VENTA
          </TabButton>
          {verPracticantes && (
            <TabButton activo={tipoReporte === "practicantes"} onClick={() => setTipoReporte("practicantes")}>
              PRACTICANTES
            </TabButton>
          )}
        </div>
      </div>

      {/* ── FILTROS ── */}
      <div className="w-full max-w-5xl space-y-4">
        {tipoReporte === "diario" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CampoFiltro label="FECHA">
              <input
                type="date"
                value={fechaDiario}
                onChange={(e) => setFechaDiario(e.target.value)}
                className="flex h-10 w-full items-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:scheme-dark"
              />
            </CampoFiltro>
            <CampoFiltro label="ESTADO EMPLEADO">
              <CustomSelect
                value={estadoDiario}
                onChange={(v) => setEstadoDiario(v as EstadoEmpleado)}
                options={OPCIONES_ESTADO_EMPLEADO}
              />
            </CampoFiltro>
          </div>
        )}

        {tipoReporte === "mensual" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <CampoFiltro label="ESTADO EMPLEADO">
              <CustomSelect
                value={estadoEmpleadoMensual}
                onChange={cambiarEstadoMensual}
                options={OPCIONES_ESTADO_EMPLEADO}
              />
            </CampoFiltro>
            <CampoFiltro label="EMPLEADOS">
              <CustomMultiSelect
                value={empleadosMensual}
                onChange={setEmpleadosMensual}
                options={opcionesEmpleadosMensual}
                placeholder="Seleccionar empleados"
                allSelected={todosEmpleadosMensual}
                onToggleAll={setTodosEmpleadosMensual}
              />
            </CampoFiltro>
            <CampoFiltro label="AÑO">
              <CustomSelect
                value={anioMensual.toString()}
                onChange={(v) => setAnioMensual(parseInt(v))}
                options={OPCIONES_ANIO}
              />
            </CampoFiltro>
            <CampoFiltro label="MES">
              <CustomSelect
                value={mesMensual.toString()}
                onChange={(v) => setMesMensual(parseInt(v))}
                options={OPCIONES_MES}
              />
            </CampoFiltro>
          </div>
        )}

        {tipoReporte === "ventas" && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <CampoFiltro label="ESTADO EMPLEADO">
              <CustomSelect
                value={estadoEmpleadoVentas}
                onChange={cambiarEstadoVentas}
                options={OPCIONES_ESTADO_EMPLEADO}
              />
            </CampoFiltro>
            <CampoFiltro label="EMPLEADOS">
              <CustomMultiSelect
                value={empleadosVentas}
                onChange={setEmpleadosVentas}
                options={opcionesEmpleadosVentas}
                placeholder="Seleccionar empleados"
                allSelected={todosEmpleadosVentas}
                onToggleAll={setTodosEmpleadosVentas}
              />
            </CampoFiltro>
            <CampoFiltro label="AÑO">
              <CustomSelect
                value={anioVentas.toString()}
                onChange={(v) => setAnioVentas(parseInt(v))}
                options={OPCIONES_ANIO}
              />
            </CampoFiltro>
            <CampoFiltro label="MES">
              <CustomSelect
                value={mesVentas.toString()}
                onChange={(v) => setMesVentas(parseInt(v))}
                options={OPCIONES_MES}
              />
            </CampoFiltro>
            <CampoFiltro label="ESTADOS VENTA">
              <CustomMultiSelect
                value={estadosVentas}
                onChange={setEstadosVentas}
                options={OPCIONES_ESTADOS_VENTA}
                placeholder="Todos los estados"
                renderOptionLabel={(option) => (
                  <span style={{ color: option.color, fontWeight: "bold" }}>
                    {option.label}
                  </span>
                )}
              />
            </CampoFiltro>
          </div>
        )}

        {/* ✅✅ FILTROS PRACTICANTES */}
        {tipoReporte === "practicantes" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CampoFiltro label="PRACTICANTES">
              <CustomMultiSelect
                value={practicantesSel}
                onChange={setPracticantesSel}
                options={opcionesPracticantes}
                placeholder="Seleccionar practicantes"
                allSelected={todosPracticantes}
                onToggleAll={setTodosPracticantes}
              />
            </CampoFiltro>
            <CampoFiltro label="MES">
              <CustomSelect
                value={mesPracticantes.toString()}
                onChange={(v) => setMesPracticantes(parseInt(v))}
                options={OPCIONES_MES}
              />
            </CampoFiltro>
            <CampoFiltro label="AÑO">
              <CustomSelect
                value={anioPracticantes.toString()}
                onChange={(v) => setAnioPracticantes(parseInt(v))}
                options={OPCIONES_ANIO}
              />
            </CampoFiltro>
          </div>
        )}
      </div>

      {/* ── BOTÓN DESCARGAR ── */}
      <Button
        onClick={handleExport}
        disabled={isExporting}
        className="w-full max-w-5xl bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-[11px] h-12 rounded-full shadow-sm gap-3 transition-colors uppercase tracking-widest"
      >
        <div className="bg-emerald-600 p-1 rounded-lg">
          <FileSpreadsheet size={16} className="text-white" strokeWidth={2.5} />
        </div>
        {getTituloBoton()}
      </Button>

      {/* ── INFO ── */}
      <div className="w-full max-w-5xl text-left">
        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 shadow-sm dark:bg-slate-800 dark:border-slate-700">
          <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2 uppercase tracking-tight dark:text-slate-200">
            {info.icon} {info.titulo}
          </h3>
          <ListaInfo items={info.items} />
        </div>
      </div>
    </Card>
  );
});