"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useCallback, useState } from "react";
import { Check, Eye, EyeOff, FilePlus, ShieldCheck, SquarePen } from "lucide-react";
import { toast } from "sonner";
import { mensajeError } from "@/features/bases/services/basesService";
import { Boton, CLASE_ETIQUETA, ModalVentas } from "@/features/ventas/components/ModalVentas";
import { SelectBuscable } from "@/features/ventas/components/SelectBuscable";
import { aEstados, SelectorSeguimientos, type EstadosElegidos } from "@/features/ventas/components/SelectorSeguimientos";
import { tablasService, type NivelAcceso, type Seccion } from "@/features/ventas/services/tablasService";
import { cn } from "@/lib/utils";
import { useConsultaVentas } from "../hooks/useConsultaVentas";

const OPCIONES: { nivel: NivelAcceso; texto: string; ayuda: string; icono: typeof Eye }[] = [
  { nivel: "ver", texto: "Ver", ayuda: "Solo lectura", icono: Eye },
  { nivel: "editar", texto: "Editar", ayuda: "Puede modificar", icono: SquarePen },
  { nivel: "ninguno", texto: "Ocultar", ayuda: "No la ve", icono: EyeOff },
];

const REGISTRAR: (typeof OPCIONES)[number] = { nivel: "registrar", texto: "Registrar", ayuda: "Solo lo suyo", icono: FilePlus };

export const NOMBRE_SECCION: Record<Seccion, string> = { general: "esta tabla", base: "la Base", canceladas: "Canceladas" };

type PermisosTablaModalProps = {
  tabla: { id: number; nombre: string };
  seccion: Seccion;
  /** En Subida no existe "Ver"; la persona asignada puede quedarse solo registrando. */
  subida?: boolean;
  onClose: () => void;
};

export function PermisosTablaModal({ tabla, seccion, subida = false, onClose }: PermisosTablaModalProps) {
  const nivelInicial: NivelAcceso = subida ? "editar" : "ver";
  const consulta = useCallback(() => tablasService.permisos(tabla.id), [tabla.id]);
  const { datos: personas, error: errorCarga, recargar } = useConsultaVentas(consulta);
  const [elegida, setElegida] = useState("");
  const [nivel, setNivel] = useState<NivelAcceso>(nivelInicial);
  const [estados, setEstados] = useState<EstadosElegidos>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const base = subida ? OPCIONES.filter((o) => o.nivel !== "ver") : OPCIONES;
  const opciones = subida && personas?.find((p) => String(p.id) === elegida)?.responsable ? [REGISTRAR, ...base] : base;
  const filtraEstados = seccion === "canceladas";
  const sinEstados = filtraEstados && nivel !== "ninguno" && estados?.length === 0;
  const conAcceso = (personas ?? []).filter((p) => p.responsable || p.niveles[seccion] !== "ninguno");

  const elegir = (valor: string) => {
    setElegida(valor);
    const persona = personas?.find((p) => String(p.id) === valor);
    const actual = persona?.niveles[seccion];
    setEstados(aEstados(persona?.seguimientos));
    setNivel(actual && actual !== "ninguno" ? actual : nivelInicial);
  };

  const guardar = async () => {
    setGuardando(true);
    setError(null);
    try {
      await tablasService.guardarPermiso(tabla.id, {
        id_usuario: Number(elegida),
        seccion,
        nivel,
        ...(filtraEstados ? { seguimientos: estados ?? [] } : {}),
      });
      await recargar();
      toast.success("Permiso guardado");
      elegir("");
    } catch (e) {
      setError(mensajeError(e, "No se pudo guardar el permiso."));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <ModalVentas
      icono={ShieldCheck}
      titulo={`Permisos de ${NOMBRE_SECCION[seccion]}`}
      descripcion={tabla.nombre}
      ancho="sm:max-w-lg"
      bloqueado={guardando}
      error={error ?? errorCarga}
      onClose={onClose}
      acciones={
        <>
          <Boton onClick={onClose} disabled={guardando}>
            Cerrar
          </Boton>
          <Boton tono="primario" icono={Check} cargando={guardando} disabled={!elegida || sinEstados} onClick={() => void guardar()}>
            Guardar
          </Boton>
        </>
      }
    >
      <div>
        <span className={CLASE_ETIQUETA}>Persona</span>
        <SelectBuscable
          value={elegida}
          onChange={elegir}
          opciones={[
            { value: "", label: personas ? "Seleccionar persona" : "Cargando…" },
            ...(personas ?? []).map((p) => ({ value: String(p.id), label: `${p.nombre} · ${p.cargo.replaceAll("_", " ")}` })),
          ]}
          placeholderBusqueda="Buscar persona…"
        />
      </div>

      <div role="radiogroup" aria-label="Permiso" className="grid grid-flow-col auto-cols-fr gap-2">
        {opciones.map(({ nivel: valor, texto, ayuda, icono: Icono }) => (
          <button
            key={valor}
            type="button"
            role="radio"
            aria-checked={nivel === valor}
            disabled={!elegida}
            onClick={() => setNivel(valor)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-[11px] font-black uppercase transition-colors disabled:opacity-40",
              elegida && nivel === valor
                ? "border-[#004a99] bg-[#004a99] text-white"
                : "border-slate-200 text-slate-600 hover:border-[#004a99]/40 dark:border-slate-700 dark:text-slate-300",
            )}
          >
            <Icono size={16} />
            {texto}
            <span className="text-[10px] font-semibold normal-case opacity-70">{ayuda}</span>
          </button>
        ))}
      </div>

      {filtraEstados && (
        <div>
          <span className={CLASE_ETIQUETA}>Estados que puede {nivel === "editar" ? "editar" : "ver"}</span>
          <SelectorSeguimientos value={estados} onChange={setEstados} deshabilitado={!elegida || nivel === "ninguno"} />
        </div>
      )}

      <section>
        <h3 className={CLASE_ETIQUETA}>Quién tiene acceso hoy</h3>
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
          {conAcceso.map((p) => {
            const opcion = [REGISTRAR, ...OPCIONES].find((o) => o.nivel === p.niveles[seccion]);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => elegir(String(p.id))}
                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="truncate">
                    {p.nombre} <EtiquetaVendedorVodafone id={p.id} className="ml-2" />
                    {p.responsable && <span className="ml-2 rounded bg-[#004a99]/10 px-1.5 py-px text-[9px] font-black uppercase text-[#004a99] dark:bg-blue-300/10 dark:text-blue-200">Asignada</span>}
                  </span>
                  <span className="shrink-0 text-[10px] font-black uppercase text-slate-500 dark:text-slate-400">
                    {opcion?.texto}
                    {filtraEstados && p.seguimientos.length > 0 && ` · ${p.seguimientos.length} ${p.seguimientos.length === 1 ? "estado" : "estados"}`}
                  </span>
                </button>
              </li>
            );
          })}
          {personas && conAcceso.length === 0 && <li className="px-3 py-3 text-xs font-medium text-slate-400">Solo los administradores.</li>}
        </ul>
      </section>
    </ModalVentas>
  );
}
