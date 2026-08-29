import * as React from "react";
import {
  FileSpreadsheet,
  Filter,
  Info,
  Calendar,
  TrendingUp,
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

interface Props {
  onExportDiario: (params: any) => void;
  onExportMensual: (params: any) => void;
  onExportVentas: (params: any) => void;
  isExporting: boolean;
}

type TipoReporte = "diario" | "mensual" | "ventas";

export function ExportarCard({
  onExportDiario,
  onExportMensual,
  onExportVentas,
  isExporting,
}: Props) {
  const [empleados, setEmpleados] = React.useState<Empleado[]>([]);
  const [cargandoEmpleados, setCargandoEmpleados] = React.useState(true);
  const [tipoReporte, setTipoReporte] = React.useState<TipoReporte>("diario");

  const [fechaDiario, setFechaDiario] = React.useState(
    new Date().toISOString().split("T")[0],
  );
  const [estadoDiario, setEstadoDiario] = React.useState<
    "activo" | "inactivo" | "todos"
  >("activo");

  const [mesMensual, setMesMensual] = React.useState(new Date().getMonth() + 1);
  const [anioMensual, setAnioMensual] = React.useState(
    new Date().getFullYear(),
  );
  const [estadoEmpleadoMensual, setEstadoEmpleadoMensual] = React.useState<
    "activo" | "inactivo" | "todos"
  >("activo");
  const [empleadosMensual, setEmpleadosMensual] = React.useState<string[]>([]);
  const [todosEmpleadosMensual, setTodosEmpleadosMensual] =
    React.useState(true);

  const [periodoVentas, setPeriodoVentas] = React.useState<"dia" | "mes">(
    "mes",
  );
  const [fechaVentas, setFechaVentas] = React.useState(
    new Date().toISOString().split("T")[0],
  );
  const [mesVentas, setMesVentas] = React.useState(new Date().getMonth() + 1);
  const [anioVentas, setAnioVentas] = React.useState(new Date().getFullYear());
  const [estadoEmpleadoVentas, setEstadoEmpleadoVentas] = React.useState<
    "activo" | "inactivo" | "todos"
  >("activo");
  const [empleadosVentas, setEmpleadosVentas] = React.useState<string[]>([]);
  const [todosEmpleadosVentas, setTodosEmpleadosVentas] = React.useState(true);
  const [estadosVentas, setEstadosVentas] = React.useState<string[]>([]);

  const cargarEmpleados = async () => {
    try {
      setCargandoEmpleados(true);
      const lista = await exportarService.getEmpleados();
      setEmpleados(lista);
    } catch (error) {
      console.error("Error al cargar empleados:", error);
    } finally {
      setCargandoEmpleados(false);
    }
  };

  React.useEffect(() => {
    cargarEmpleados();
  }, []);

  const meses = [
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

  const handleExport = () => {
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
      const fecha =
        periodoVentas === "dia"
          ? fechaVentas
          : `${anioVentas}-${String(mesVentas).padStart(2, "0")}`;
      onExportVentas({
        tipoPeriodo: periodoVentas,
        fecha,
        empleadosIds: todosEmpleadosVentas
          ? undefined
          : empleadosVentas.length > 0
            ? empleadosVentas
            : undefined,
        estados: estadosVentas.length > 0 ? estadosVentas : undefined,
        estadoEmpleados: estadoEmpleadoVentas,
      });
    }
  };

  const getTituloBoton = () => {
    if (tipoReporte === "diario")
      return `DESCARGAR REPORTE DIARIO - ${fechaDiario}`;
    if (tipoReporte === "mensual")
      return `DESCARGAR REPORTE MENSUAL - ${meses[mesMensual - 1]} ${anioMensual}`;
    return `DESCARGAR REPORTE DE VENTAS`;
  };

  const opcionesEstadoEmpleado = [
    { value: "activo", label: "ACTIVOS" },
    { value: "inactivo", label: "NO ACTIVOS" },
    { value: "todos", label: "TODOS" },
  ];

  const opcionesMes = meses.map((mes, idx) => ({
    value: (idx + 1).toString(),
    label: mes,
  }));

  const currentYear = new Date().getFullYear();
  const opcionesAnio = [currentYear - 1, currentYear, currentYear + 1].map(
    (anio) => ({
      value: anio.toString(),
      label: anio.toString(),
    }),
  );

  const opcionesEmpleados = empleados.map((emp) => ({
    value: emp.id,
    label: emp.nombre,
  }));

  const opcionesEstadosVenta = [
    { value: "Firmado", label: "FIRMADO", color: "#F59E0B" },
    { value: "Cierre Completo", label: "CIERRE COMPLETO", color: "#10B981" },
    { value: "Cancelada", label: "CANCELADA", color: "#EF4444" },
  ];

  return (
    <Card className="bg-white rounded-4xl shadow-1xl border border-white/50 p-8 md:p-12 flex flex-col items-center text-center space-y-8 shrink-0 relative dark:bg-slate-900 dark:border-slate-800">
      <div className="space-y-4 pt-4">
        <h2 className="text-3xl md:text-4xl font-black text-[#004a99] uppercase tracking-tighter leading-none dark:text-white">
          EXPORTAR EXCEL
        </h2>
        <p className="text-sm font-semibold text-slate-400 max-w-md mx-auto leading-relaxed">
          Descargar reportes diarios, mensuales y de ventas en Excel
        </p>
      </div>

      <div className="w-full max-w-5xl">
        <div className="grid grid-cols-3 gap-2 bg-slate-100 rounded-xl p-1 dark:bg-slate-800">
          <button
            onClick={() => setTipoReporte("diario")}
            className={`rounded-lg px-4 py-3 font-bold text-xs uppercase tracking-wide transition-all border-2 ${
              tipoReporte === "diario"
                ? "bg-[#4e81ee] text-white shadow-md border-[#4e81ee]"
                : "text-slate-600 hover:bg-slate-200 hover:border-slate-300 border-transparent dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:border-slate-600"
            }`}
          >
            REPORTE DIARIO
          </button>
          <button
            onClick={() => setTipoReporte("mensual")}
            className={`rounded-lg px-4 py-3 font-bold text-xs uppercase tracking-wide transition-all border-2 ${
              tipoReporte === "mensual"
                ? "bg-[#4e81ee] text-white shadow-md border-[#4e81ee]"
                : "text-slate-600 hover:bg-slate-200 hover:border-slate-300 border-transparent dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:border-slate-600"
            }`}
          >
            REPORTE MENSUAL
          </button>
          <button
            onClick={() => setTipoReporte("ventas")}
            className={`rounded-lg px-4 py-3 font-bold text-xs uppercase tracking-wide transition-all border-2 ${
              tipoReporte === "ventas"
                ? "bg-[#4e81ee] text-white shadow-md border-[#4e81ee]"
                : "text-slate-600 hover:bg-slate-200 hover:border-slate-300 border-transparent dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:border-slate-600"
            }`}
          >
            REPORTE MENSUAL VENTA
          </button>
        </div>
      </div>

      <div className="w-full max-w-5xl space-y-4">
        {tipoReporte === "diario" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-slate-700 text-left dark:text-slate-200">
                FECHA
              </Label>
              <input
                type="date"
                value={fechaDiario}
                onChange={(e) => setFechaDiario(e.target.value)}
                className="flex h-11 w-full items-center rounded-xl border border-input bg-background px-4 py-2 text-sm font-bold text-foreground ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all hover:border-[#4e81ee] hover:shadow-md dark:scheme-dark"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-slate-700 text-left dark:text-slate-200">
                ESTADO EMPLEADO
              </Label>
              <CustomSelect
                value={estadoDiario}
                onChange={(v) => setEstadoDiario(v as any)}
                options={opcionesEstadoEmpleado}
              />
            </div>
          </div>
        )}

        {tipoReporte === "mensual" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-slate-700 text-left dark:text-slate-200">
                EMPLEADOS
              </Label>
              <CustomMultiSelect
                value={empleadosMensual}
                onChange={setEmpleadosMensual}
                options={opcionesEmpleados}
                placeholder="Seleccionar empleados"
                allSelected={todosEmpleadosMensual}
                onToggleAll={setTodosEmpleadosMensual}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-slate-700 text-left dark:text-slate-200">
                ESTADO EMPLEADO
              </Label>
              <CustomSelect
                value={estadoEmpleadoMensual}
                onChange={(v) => setEstadoEmpleadoMensual(v as any)}
                options={opcionesEstadoEmpleado}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-slate-700 text-left dark:text-slate-200">
                MES
              </Label>
              <CustomSelect
                value={mesMensual.toString()}
                onChange={(v) => setMesMensual(parseInt(v))}
                options={opcionesMes}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-slate-700 text-left dark:text-slate-200">
                AÑO
              </Label>
              <CustomSelect
                value={anioMensual.toString()}
                onChange={(v) => setAnioMensual(parseInt(v))}
                options={opcionesAnio}
              />
            </div>
          </div>
        )}

        {tipoReporte === "ventas" && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-slate-700 text-left dark:text-slate-200">
                EMPLEADOS
              </Label>
              <CustomMultiSelect
                value={empleadosVentas}
                onChange={setEmpleadosVentas}
                options={opcionesEmpleados}
                placeholder="Seleccionar empleados"
                allSelected={todosEmpleadosVentas}
                onToggleAll={setTodosEmpleadosVentas}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-slate-700 text-left dark:text-slate-200">
                ESTADO EMPLEADO
              </Label>
              <CustomSelect
                value={estadoEmpleadoVentas}
                onChange={(v) => setEstadoEmpleadoVentas(v as any)}
                options={opcionesEstadoEmpleado}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-slate-700 text-left dark:text-slate-200">
                MES
              </Label>
              <CustomSelect
                value={mesVentas.toString()}
                onChange={(v) => setMesVentas(parseInt(v))}
                options={opcionesMes}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-slate-700 text-left dark:text-slate-200">
                AÑO
              </Label>
              <CustomSelect
                value={anioVentas.toString()}
                onChange={(v) => setAnioVentas(parseInt(v))}
                options={opcionesAnio}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-slate-700 text-left dark:text-slate-200">
                ESTADOS VENTA
              </Label>
              <CustomMultiSelect
                value={estadosVentas}
                onChange={setEstadosVentas}
                options={opcionesEstadosVenta}
                placeholder="Todos los estados"
                renderOptionLabel={(option) => (
                  <span style={{ color: option.color, fontWeight: "bold" }}>
                    {option.label}
                  </span>
                )}
              />
            </div>
          </div>
        )}
      </div>

      <Button
        onClick={handleExport}
        disabled={isExporting}
        className="w-full max-w-5xl bg-[#4e81ee] hover:bg-[#3b6cd8] text-white font-bold text-[11px] h-12 rounded-xl shadow-lg gap-3 transition-all hover:scale-105 active:scale-95 border-b-4 border-blue-700 uppercase tracking-widest"
      >
        <div className="bg-green-500/90 p-1 rounded-lg shadow-inner">
          <FileSpreadsheet size={16} className="text-white" strokeWidth={2.5} />
        </div>
        {getTituloBoton()}
      </Button>

      <div className="w-full max-w-5xl text-left">
        <div className="bg-slate-50/80 rounded-[1.2rem] p-6 border border-slate-100 shadow-inner dark:bg-slate-800/50 dark:border-slate-700">
          <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2 uppercase tracking-tight dark:text-slate-200">
            {tipoReporte === "diario" && (
              <>
                <Info size={16} className="text-slate-400" /> EXPORTACIÓN DIARIA
              </>
            )}
            {tipoReporte === "mensual" && (
              <>
                <Calendar size={16} className="text-slate-400" /> EXPORTACIÓN
                MENSUAL
              </>
            )}
            {tipoReporte === "ventas" && (
              <>
                <TrendingUp size={16} className="text-slate-400" /> EXPORTACIÓN
                DE VENTAS
              </>
            )}
          </h3>
          <ul className="space-y-3">
            {tipoReporte === "diario" &&
              [
                "Descarga asistencia del día.",
                "Incluye horas de entrada, salida y descansos.",
                '"F" = sin registro.',
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-[11px] font-bold text-slate-500 leading-tight dark:text-slate-400"
                >
                  <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-300 shrink-0 dark:bg-slate-600" />
                  {item}
                </li>
              ))}
            {tipoReporte === "mensual" &&
              [
                "Registros día por día del mes.",
                "Incluye entrada, breaks, almuerzo y salida.",
                "Agrupado por empleado.",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-[11px] font-bold text-slate-500 leading-tight dark:text-slate-400"
                >
                  <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-300 shrink-0 dark:bg-slate-600" />
                  {item}
                </li>
              ))}
            {tipoReporte === "ventas" &&
              [
                "Empleado, fecha, cliente y DNI.",
                "Campaña y estado de venta.",
                "Sin monto (solo información).",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-[11px] font-bold text-slate-500 leading-tight dark:text-slate-400"
                >
                  <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-300 shrink-0 dark:bg-slate-600" />
                  {item}
                </li>
              ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
