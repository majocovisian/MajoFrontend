"use client";

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { AlertCircle, ClipboardList, History, Loader2, SendHorizontal } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { textoSobre } from "@/features/bases/lib/coloresEstado";
import { basesService, mensajeError } from "@/features/bases/services/basesService";
import type { EstadoBase } from "@/features/bases/types/bases.types";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { cn } from "@/lib/utils";
import type { Venta, VentaComentario } from "@/types/venta.types";
import {
  ventasService,
  type DatosFormularioVenta,
  type FormularioVentaRespuesta,
  type OpcionFormulario,
  type OpcionesFormulario,
} from "../services/ventasService";
import { CLAVE_CANCELADO } from "../constants/ventas.constants";
import { useSeguimientos } from "../hooks/useSeguimientos";
import { useBorradorVenta } from "../hooks/useBorradorVenta";
import { CampoFecha } from "./CampoFecha";
import { SelectBuscable, type OpcionBuscable } from "./SelectBuscable";

type VentaFormularioModalProps = {
  venta: Venta;
  onClose: () => void;
  onGuardado: (cambios: Partial<Venta>) => void;
  onComentarioAgregado: (texto: string) => void;
  soloLectura?: boolean;
  modoEnvio?: boolean;
};

type Formulario = {
  idSupervisor: string;
  idAgente: string;
  idEstado: string;
  seguimiento: string;
  nombreComercial: string;
  codigoAsesor: string;
  fechaRecupero: string;
  idTipoCliente: string;
  idTipoDocumento: string;
  nroDocumento: string;
  nombreCliente: string;
  fechaNacimiento: string;
  operadorDonante: string;
  email: string;
  movilContacto: string;
  idEntidadBancaria: string;
  cuenta: string;
  direccion: string;
  idProvincia: string;
  localidad: string;
  movilContacto2: string;
  cambioTitularidad: string;
};

type CampoObligatorio = Exclude<keyof Formulario, "seguimiento" | "operadorDonante" | "email" | "idEntidadBancaria" | "cuenta" | "movilContacto2" | "cambioTitularidad">;

const MAXIMO_COMENTARIO = 2000;
const SIN_AUTOCOMPLETAR = "nope";
const FECHA_BORRADOR = new Intl.DateTimeFormat("es", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const PATRON_MOVIL = /^[67]\d{8}$/;
const PATRON_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const hoyLocal = () => {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return `${ahora.getFullYear()}-${mes}-${dia}`;
};

const CLASE_INPUT =
  "h-10 w-full rounded-xl border bg-white px-3 text-xs font-bold uppercase text-slate-900 shadow-sm placeholder:font-medium placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:bg-slate-900 dark:text-white";

const OBLIGATORIOS: CampoObligatorio[] = [
  "idSupervisor",
  "idAgente",
  "idEstado",
  "nombreComercial",
  "codigoAsesor",
  "fechaRecupero",
  "idTipoCliente",
  "idTipoDocumento",
  "nroDocumento",
  "nombreCliente",
  "fechaNacimiento",
  "movilContacto",
  "direccion",
  "idProvincia",
  "localidad",
];

function vacio(): Formulario {
  return {
    idSupervisor: "",
    idAgente: "",
    idEstado: "",
    seguimiento: "",
    nombreComercial: "",
    codigoAsesor: "",
    fechaRecupero: hoyLocal(),
    idTipoCliente: "",
    idTipoDocumento: "",
    nroDocumento: "",
    nombreCliente: "",
    fechaNacimiento: "",
    operadorDonante: "",
    email: "",
    movilContacto: "",
    idEntidadBancaria: "",
    cuenta: "",
    direccion: "",
    idProvincia: "",
    localidad: "",
    movilContacto2: "",
    cambioTitularidad: "",
  };
}

function desdeRespuesta(r: FormularioVentaRespuesta): Formulario {
  const f = r.formulario;
  const base = vacio();
  const estado = r.id_estado === null ? "" : String(r.id_estado);
  if (!f) {
    return {
      ...base,
      idEstado: estado,
      nroDocumento: (r.base.dni ?? "").toUpperCase(),
      nombreCliente: (r.base.nombre ?? "").toUpperCase(),
      movilContacto: r.base.numero,
      operadorDonante: (r.base.operador ?? "").toUpperCase(),
    };
  }
  return {
    idSupervisor: String(f.id_supervisor),
    idAgente: String(f.id_agente),
    idEstado: estado,
    seguimiento: f.seguimiento ? String(f.seguimiento) : "",
    nombreComercial: f.nombre_comercial,
    codigoAsesor: f.codigo_asesor,
    fechaRecupero: f.fecha_recupero,
    idTipoCliente: String(f.id_tipo_cliente),
    idTipoDocumento: String(f.id_tipo_documento),
    nroDocumento: f.nro_documento,
    nombreCliente: f.nombre_cliente,
    fechaNacimiento: f.fecha_nacimiento,
    operadorDonante: (r.base.operador ?? "").toUpperCase(),
    email: f.email ?? "",
    movilContacto: f.movil_contacto,
    idEntidadBancaria: f.id_entidad_bancaria === null ? "" : String(f.id_entidad_bancaria),
    cuenta: f.cuenta ?? "",
    direccion: f.direccion,
    idProvincia: String(f.id_provincia),
    localidad: f.localidad,
    movilContacto2: f.movil_contacto_2 ?? "",
    cambioTitularidad: f.cambio_titularidad_nombre ?? "",
  };
}

function opcionesSelect(lista: OpcionFormulario[], guardada: { id: string; nombre?: string } | null, placeholder: string): OpcionBuscable[] {
  const items = lista.map((o) => ({ value: String(o.id), label: o.nombre }));
  if (guardada?.id && guardada.nombre && !items.some((i) => i.value === guardada.id)) {
    items.push({ value: guardada.id, label: guardada.nombre });
  }
  return [{ value: "", label: placeholder }, ...items];
}

export function VentaFormularioModal({ venta, onClose, onGuardado, onComentarioAgregado, soloLectura = false, modoEnvio = false }: VentaFormularioModalProps) {
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [form, setForm] = useState<Formulario>(vacio);
  const [opciones, setOpciones] = useState<OpcionesFormulario | null>(null);
  const [estados, setEstados] = useState<EstadoBase[]>([]);
  const [respuesta, setRespuesta] = useState<FormularioVentaRespuesta | null>(null);
  const [comentarios, setComentarios] = useState<VentaComentario[]>([]);
  const [intentado, setIntentado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);
  const [borrador, setBorrador] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorComentario, setErrorComentario] = useState<string | null>(null);
  const { user } = useLayoutSession();
  const {
    pendiente,
    cambioDespues,
    preparar: prepararBorrador,
    recuperar,
    descartar,
    eliminar: eliminarBorrador,
  } = useBorradorVenta<Formulario>({
    idUsuario: user?.id && !soloLectura ? String(user.id) : null,
    idVenta: venta.id,
    form,
    comentario: borrador,
    restaurar: (datos, comentario) => {
      setForm(datos);
      setBorrador(comentario);
    },
  });

  useEffect(() => {
    let vigente = true;
    Promise.all([
      ventasService.obtenerFormulario(venta.id),
      ventasService.opcionesFormulario(),
      basesService.getEstados(),
      ventasService.comentarios(venta.id),
    ])
      .then(async ([datos, ops, listaEstados, listaComentarios]) => {
        const formServidor = desdeRespuesta(datos);
        const activarBorrador = await prepararBorrador(formServidor, JSON.stringify([datos.formulario, datos.id_estado, datos.base]));
        if (!vigente) return;
        activarBorrador();
        setRespuesta(datos);
        setForm(formServidor);
        setOpciones(ops);
        setEstados(listaEstados);
        setComentarios(listaComentarios);
      })
      .catch((e) => vigente && setErrorCarga(mensajeError(e, "No se pudo cargar el formulario.")))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [venta.id, prepararBorrador]);

  const actualizar = <K extends keyof Formulario>(campo: K, valor: Formulario[K]) =>
    setForm((previo) => ({ ...previo, [campo]: valor }));

  const texto = (campo: keyof Formulario) => (valor: string) => actualizar(campo, valor.toUpperCase() as Formulario[typeof campo]);
  const soloDigitos = (campo: keyof Formulario) => (valor: string) =>
    actualizar(campo, valor.replace(/\D/g, "").slice(0, 9) as Formulario[typeof campo]);

  const guardado = respuesta?.formulario ?? null;

  const selectSupervisor = useMemo(
    () =>
      opcionesSelect(
        opciones?.supervisores ?? [],
        guardado ? { id: String(guardado.id_supervisor), nombre: guardado.supervisor } : null,
        "Seleccionar supervisor",
      ),
    [opciones, guardado],
  );
  const selectAgente = useMemo(
    () =>
      opcionesSelect(
        opciones?.agentes ?? [],
        guardado ? { id: String(guardado.id_agente), nombre: guardado.agente } : null,
        "Seleccionar agente",
      ),
    [opciones, guardado],
  );
  const selectTipoCliente = useMemo(
    () =>
      opcionesSelect(
        opciones?.tipos_cliente ?? [],
        guardado ? { id: String(guardado.id_tipo_cliente), nombre: guardado.tipo_cliente } : null,
        "Seleccionar",
      ),
    [opciones, guardado],
  );
  const selectTipoDocumento = useMemo(
    () =>
      opcionesSelect(
        opciones?.tipos_documento ?? [],
        guardado ? { id: String(guardado.id_tipo_documento), nombre: guardado.tipo_documento } : null,
        "Seleccionar",
      ),
    [opciones, guardado],
  );
  const selectEntidad = useMemo(
    () =>
      opcionesSelect(
        opciones?.entidades_bancarias ?? [],
        guardado?.id_entidad_bancaria && guardado.entidad_bancaria
          ? { id: String(guardado.id_entidad_bancaria), nombre: guardado.entidad_bancaria }
          : null,
        "Sin entidad",
      ),
    [opciones, guardado],
  );
  const selectProvincia = useMemo(
    () =>
      opcionesSelect(
        opciones?.provincias ?? [],
        guardado ? { id: String(guardado.id_provincia), nombre: guardado.provincia } : null,
        "Seleccionar provincia",
      ),
    [opciones, guardado],
  );
  const selectEstado = useMemo<OpcionBuscable[]>(
    () =>
      estados
        .filter((e) => e.clave === CLAVE_CANCELADO)
        .map((e) => ({
          value: String(e.id),
          label: e.nombre,
          icono: <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: e.color }} />,
        })),
    [estados],
  );

  const seguimientos = useSeguimientos();
  const selectSeguimiento = useMemo<OpcionBuscable[]>(
    () => [
      { value: "", label: "Sin estado" },
      ...(venta.seguimiento && !seguimientos.some((s) => s.id === venta.seguimiento?.id)
        ? [venta.seguimiento, ...seguimientos]
        : seguimientos
      ).map((s) => ({
        value: String(s.id),
        label: s.nombre,
        icono: <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />,
      })),
    ],
    [seguimientos, venta.seguimiento],
  );

  const colorEstado = modoEnvio
    ? (estados.find((e) => String(e.id) === form.idEstado)?.color ?? (String(venta.estado?.id) === form.idEstado ? venta.estado?.color : undefined))
    : [venta.seguimiento, ...seguimientos].find((s) => String(s?.id) === form.seguimiento)?.color;

  const errores = useMemo(() => {
    const lista = new Set<string>();
    OBLIGATORIOS.forEach((campo) => {
      if (campo === "idEstado" && !modoEnvio) return;
      if (!form[campo].trim()) lista.add(campo);
    });
    if (form.movilContacto && !PATRON_MOVIL.test(form.movilContacto)) lista.add("movilContacto");
    if (form.movilContacto2 && !PATRON_MOVIL.test(form.movilContacto2)) lista.add("movilContacto2");
    if (form.email && !PATRON_EMAIL.test(form.email)) lista.add("email");
    return lista;
  }, [form, modoEnvio]);

  const mostrarError = (campo: string) => intentado && errores.has(campo);
  const borde = (campo: string) => (mostrarError(campo) ? "border-rose-400" : "border-slate-200 dark:border-slate-700");

  const guardar = async () => {
    setIntentado(true);
    setErrorGuardado(null);
    if (errores.size > 0 || guardando || pendiente) return;
    setGuardando(true);
    const datos: DatosFormularioVenta = {
      id_supervisor: Number(form.idSupervisor),
      id_agente: Number(form.idAgente),
      ...(modoEnvio ? { id_estado: Number(form.idEstado) } : { seguimiento: Number(form.seguimiento) || null }),
      nombre_comercial: form.nombreComercial,
      codigo_asesor: form.codigoAsesor,
      fecha_recupero: form.fechaRecupero,
      id_tipo_cliente: Number(form.idTipoCliente),
      id_tipo_documento: Number(form.idTipoDocumento),
      nro_documento: form.nroDocumento,
      nombre_cliente: form.nombreCliente,
      fecha_nacimiento: form.fechaNacimiento,
      operador_donante: form.operadorDonante || null,
      email: form.email || null,
      movil_contacto: form.movilContacto,
      id_entidad_bancaria: form.idEntidadBancaria ? Number(form.idEntidadBancaria) : null,
      cuenta: form.cuenta || null,
      direccion: form.direccion,
      id_provincia: Number(form.idProvincia),
      localidad: form.localidad,
      movil_contacto_2: form.movilContacto2 || null,
      cambio_titularidad_nombre: form.cambioTitularidad || null,
    };
    try {
      const resultado = await ventasService.guardarFormulario(venta.id, datos);
      const cambiaSeguimiento = !modoEnvio && resultado.seguimiento !== (venta.seguimiento?.id ?? null);
      const seguimiento = seguimientos.find((s) => s.id === resultado.seguimiento) ?? (cambiaSeguimiento ? null : venta.seguimiento);
      onGuardado({
        dni: resultado.dni,
        cliente: resultado.nombre,
        numero: resultado.numero,
        operador: resultado.operador ?? null,
        enviado: true,
        seguimiento,
        ...(cambiaSeguimiento
          ? {
              ultimoComentario: `Estado: ${venta.seguimiento?.nombre ?? "SIN ESTADO"} → ${seguimiento?.nombre ?? "SIN ESTADO"}`,
              totalComentarios: venta.totalComentarios + 1,
            }
          : {}),
      });
      await eliminarBorrador();
      onClose();
    } catch (e) {
      setErrorGuardado(`${mensajeError(e, "No se pudo guardar la venta.")} Lo escrito queda como borrador en este equipo.`);
    } finally {
      setGuardando(false);
    }
  };

  const enviarComentario = async () => {
    const textoComentario = borrador.trim();
    if (!textoComentario || enviando) return;
    setEnviando(true);
    setErrorComentario(null);
    try {
      const nuevo = await ventasService.comentar(venta.id, textoComentario);
      setComentarios((previos) => [nuevo, ...previos]);
      setBorrador("");
      onComentarioAgregado(nuevo.texto);
    } catch (e) {
      setErrorComentario(mensajeError(e, "No se pudo guardar el comentario."));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && !guardando && onClose()}>
      <DialogContent className="flex max-h-[92vh] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-5xl dark:bg-slate-900">
        <header className="flex items-center gap-4 border-b border-slate-200 px-6 py-5 pr-12 dark:border-slate-800">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm">
            <ClipboardList size={20} />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-lg font-black uppercase tracking-tight text-[#004a99] dark:text-[#5c9dff]">
              {soloLectura ? "Ver" : "Ver / Editar"} venta #{venta.id}
            </DialogTitle>
            <DialogDescription className="mt-0.5 truncate text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              {venta.cliente || venta.numero}
            </DialogDescription>
          </div>
        </header>

        {cargando ? (
          <div className="flex items-center justify-center gap-2 py-24 text-sm font-semibold text-slate-400">
            <Loader2 size={16} className="animate-spin" />
            Cargando formulario…
          </div>
        ) : errorCarga ? (
          <div className="px-6 py-16 text-center">
            <p role="alert" className="text-sm font-bold text-rose-600 dark:text-rose-300">
              {errorCarga}
            </p>
          </div>
        ) : (
          <>
            {pendiente && (
              <div role="alert" className="flex flex-wrap items-center gap-3 border-b border-amber-300 bg-amber-50 px-6 py-3 dark:border-amber-500/30 dark:bg-amber-500/10">
                <History size={18} className="shrink-0 text-amber-600 dark:text-amber-300" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black text-amber-900 dark:text-amber-100">
                    Tienes un borrador sin guardar del {FECHA_BORRADOR.format(pendiente.guardadoEn)}
                  </p>
                  {cambioDespues && (
                    <p className="mt-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
                      La venta cambió después. Al recuperar solo se aplican los campos que tú modificaste: revísalos antes de guardar.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={descartar}
                  className="flex h-9 items-center rounded-full border border-[#004a99] bg-white px-4 text-[11px] font-black uppercase text-[#004a99] shadow-sm transition-colors hover:bg-[#004a99]/10 dark:border-[#5c9dff] dark:bg-slate-900 dark:text-[#5c9dff]"
                >
                  Descartar
                </button>
                <button
                  type="button"
                  onClick={recuperar}
                  className="flex h-9 items-center rounded-full bg-[#004a99] px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd]"
                >
                  Recuperar
                </button>
              </div>
            )}
            <div inert={pendiente !== null} className={cn("flex-1 overflow-y-auto bg-[#004a99]/5 dark:bg-slate-950/40", pendiente && "opacity-50")}>
              <Seccion titulo="Cabecera de la venta" inerte={soloLectura}>
                <Campo etiqueta="Supervisor" obligatorio error={mostrarError("idSupervisor")} className="md:col-span-2">
                  <SelectBuscable
                    value={form.idSupervisor}
                    onChange={(v) => actualizar("idSupervisor", v)}
                    opciones={selectSupervisor}
                    placeholderBusqueda="Buscar supervisor…"
                  />
                </Campo>
                <Campo etiqueta="Agente" obligatorio error={mostrarError("idAgente")} className="md:col-span-2">
                  <SelectBuscable
                    value={form.idAgente}
                    onChange={(v) => actualizar("idAgente", v)}
                    opciones={selectAgente}
                    placeholderBusqueda="Buscar agente…"
                  />
                </Campo>
                <Campo etiqueta="Estado" obligatorio={modoEnvio} error={mostrarError("idEstado")} className="md:col-span-2">
                  <div
                    className="rounded-xl [&_button]:font-black [&_button]:uppercase"
                    style={
                      colorEstado
                        ? ({ "--estado": colorEstado, "--estado-texto": textoSobre(colorEstado) } as CSSProperties)
                        : undefined
                    }
                  >
                    <div
                      className={cn(colorEstado && "[&_button]:border-(--estado) [&_button]:bg-(--estado) [&_button]:text-(--estado-texto) [&_button:hover]:bg-(--estado)")}
                    >
                      <SelectBuscable
                        value={modoEnvio ? form.idEstado : (form.seguimiento ?? "")}
                        onChange={(v) => actualizar(modoEnvio ? "idEstado" : "seguimiento", v)}
                        opciones={modoEnvio ? selectEstado : selectSeguimiento}
                        placeholderBusqueda="Buscar estado…"
                      />
                    </div>
                  </div>
                </Campo>
                <Campo etiqueta="Nombre comercial" obligatorio error={mostrarError("nombreComercial")} className="md:col-span-2">
                  <input
                    autoComplete={SIN_AUTOCOMPLETAR}
                    value={form.nombreComercial}
                    onChange={(e) => texto("nombreComercial")(e.target.value)}
                    maxLength={250}
                    className={cn(CLASE_INPUT, borde("nombreComercial"))}
                  />
                </Campo>
                <Campo etiqueta="Código asesor" obligatorio error={mostrarError("codigoAsesor")} className="md:col-span-2">
                  <input
                    autoComplete={SIN_AUTOCOMPLETAR}
                    value={form.codigoAsesor}
                    onChange={(e) => texto("codigoAsesor")(e.target.value)}
                    maxLength={50}
                    className={cn(CLASE_INPUT, borde("codigoAsesor"))}
                  />
                </Campo>
                <Campo etiqueta="Fecha recupero" obligatorio error={mostrarError("fechaRecupero")} className="md:col-span-2">
                  <CampoFecha
                    value={form.fechaRecupero}
                    onChange={(v) => actualizar("fechaRecupero", v)}
                    invalido={mostrarError("fechaRecupero")}
                    desde={new Date(2000, 0, 1)}
                  />
                </Campo>
              </Seccion>

              <Seccion titulo="Datos del cliente" inerte={soloLectura}>
                <Campo etiqueta="Tipo de cliente" obligatorio error={mostrarError("idTipoCliente")} className="md:col-span-2">
                  <SelectBuscable
                    value={form.idTipoCliente}
                    onChange={(v) => actualizar("idTipoCliente", v)}
                    opciones={selectTipoCliente}
                    placeholderBusqueda="Buscar…"
                  />
                </Campo>
                <Campo etiqueta="Tipo de documento" obligatorio error={mostrarError("idTipoDocumento")} className="md:col-span-2">
                  <SelectBuscable
                    value={form.idTipoDocumento}
                    onChange={(v) => actualizar("idTipoDocumento", v)}
                    opciones={selectTipoDocumento}
                    placeholderBusqueda="Buscar…"
                  />
                </Campo>
                <Campo etiqueta="Nro. de documento" obligatorio error={mostrarError("nroDocumento")} className="md:col-span-2">
                  <input
                    autoComplete={SIN_AUTOCOMPLETAR}
                    value={form.nroDocumento}
                    onChange={(e) => texto("nroDocumento")(e.target.value)}
                    maxLength={20}
                    className={cn(CLASE_INPUT, borde("nroDocumento"))}
                  />
                </Campo>
                <Campo etiqueta="Nombre del cliente" obligatorio error={mostrarError("nombreCliente")} className="md:col-span-4">
                  <input
                    autoComplete={SIN_AUTOCOMPLETAR}
                    value={form.nombreCliente}
                    onChange={(e) => texto("nombreCliente")(e.target.value)}
                    maxLength={200}
                    className={cn(CLASE_INPUT, borde("nombreCliente"))}
                  />
                </Campo>
                <Campo etiqueta="Fecha de nacimiento" obligatorio error={mostrarError("fechaNacimiento")} className="md:col-span-2">
                  <CampoFecha
                    value={form.fechaNacimiento}
                    onChange={(v) => actualizar("fechaNacimiento", v)}
                    invalido={mostrarError("fechaNacimiento")}
                    hasta={new Date()}
                  />
                </Campo>
                <Campo etiqueta="Operador donante" className="md:col-span-2">
                  <input
                    autoComplete={SIN_AUTOCOMPLETAR}
                    value={form.operadorDonante}
                    onChange={(e) => texto("operadorDonante")(e.target.value)}
                    maxLength={100}
                    className={cn(CLASE_INPUT, borde("operadorDonante"))}
                  />
                </Campo>
                <Campo
                  etiqueta="Móvil de contacto"
                  obligatorio
                  error={mostrarError("movilContacto")}
                  ayuda="9 dígitos, empieza por 6 o 7"
                  className="md:col-span-2"
                >
                  <input
                    autoComplete={SIN_AUTOCOMPLETAR}
                    value={form.movilContacto}
                    onChange={(e) => soloDigitos("movilContacto")(e.target.value)}
                    inputMode="numeric"
                    className={cn(CLASE_INPUT, borde("movilContacto"))}
                  />
                </Campo>
                <Campo etiqueta="Móvil de contacto 2" error={mostrarError("movilContacto2")} ayuda="9 dígitos, empieza por 6 o 7" className="md:col-span-2">
                  <input
                    autoComplete={SIN_AUTOCOMPLETAR}
                    value={form.movilContacto2}
                    onChange={(e) => soloDigitos("movilContacto2")(e.target.value)}
                    inputMode="numeric"
                    className={cn(CLASE_INPUT, borde("movilContacto2"))}
                  />
                </Campo>
                <Campo etiqueta="Email" error={mostrarError("email")} ayuda="Correo no válido" className="md:col-span-2">
                  <input
                    autoComplete={SIN_AUTOCOMPLETAR}
                    type="text"
                    inputMode="email"
                    value={form.email}
                    onChange={(e) => actualizar("email", e.target.value.trim().slice(0, 150))}
                    className={cn(CLASE_INPUT, "normal-case", borde("email"))}
                  />
                </Campo>
                <Campo etiqueta="Entidad bancaria" className="md:col-span-2">
                  <SelectBuscable
                    value={form.idEntidadBancaria}
                    onChange={(v) => actualizar("idEntidadBancaria", v)}
                    opciones={selectEntidad}
                    placeholderBusqueda="Buscar banco…"
                  />
                </Campo>
                <Campo etiqueta="Cuenta" className="md:col-span-2">
                  <input
                    autoComplete={SIN_AUTOCOMPLETAR}
                    value={form.cuenta}
                    onChange={(e) => texto("cuenta")(e.target.value.replace(/\s/g, "").slice(0, 34))}
                    className={cn(CLASE_INPUT, borde("cuenta"))}
                  />
                </Campo>
                <Campo etiqueta="Dirección" obligatorio error={mostrarError("direccion")} className="md:col-span-6">
                  <textarea
                    autoComplete={SIN_AUTOCOMPLETAR}
                    value={form.direccion}
                    onChange={(e) => texto("direccion")(e.target.value)}
                    maxLength={500}
                    rows={2}
                    placeholder="Calle y número, cód. postal, piso/puerta, esc/bloque"
                    className={cn(CLASE_INPUT, "h-auto resize-none py-2", borde("direccion"))}
                  />
                  <span className="mt-1 block text-right text-[10px] font-semibold tabular-nums text-slate-400">{form.direccion.length}/500</span>
                </Campo>
                <Campo etiqueta="Provincia" obligatorio error={mostrarError("idProvincia")} className="md:col-span-3">
                  <SelectBuscable
                    value={form.idProvincia}
                    onChange={(v) => actualizar("idProvincia", v)}
                    opciones={selectProvincia}
                    placeholderBusqueda="Buscar provincia…"
                  />
                </Campo>
                <Campo etiqueta="Localidad" obligatorio error={mostrarError("localidad")} className="md:col-span-3">
                  <input
                    autoComplete={SIN_AUTOCOMPLETAR}
                    value={form.localidad}
                    onChange={(e) => texto("localidad")(e.target.value)}
                    maxLength={150}
                    className={cn(CLASE_INPUT, borde("localidad"))}
                  />
                </Campo>
                <Campo etiqueta="Cambio de titularidad nombre" className="md:col-span-6">
                  <input
                    autoComplete={SIN_AUTOCOMPLETAR}
                    value={form.cambioTitularidad}
                    onChange={(e) => texto("cambioTitularidad")(e.target.value)}
                    maxLength={200}
                    className={cn(CLASE_INPUT, borde("cambioTitularidad"))}
                  />
                </Campo>
              </Seccion>

              <Seccion titulo="Comentarios">
                <div className={cn("grid gap-4 md:col-span-6", !soloLectura && "md:grid-cols-2")}>
                  {!soloLectura && (
                    <div>
                      <textarea
                        autoComplete={SIN_AUTOCOMPLETAR}
                        value={borrador}
                        onChange={(e) => setBorrador(e.target.value.toUpperCase())}
                        maxLength={MAXIMO_COMENTARIO}
                        disabled={enviando}
                        placeholder="Escriba su comentario…"
                        aria-label="Nuevo comentario"
                        className="h-44 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium uppercase text-slate-900 shadow-sm placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                      {errorComentario && (
                        <p role="alert" className="mt-2 text-xs font-semibold text-rose-600 dark:text-rose-300">
                          {errorComentario}
                        </p>
                      )}
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[10px] font-semibold tabular-nums text-slate-400">
                          {borrador.length}/{MAXIMO_COMENTARIO}
                        </span>
                        <button
                          type="button"
                          onClick={() => void enviarComentario()}
                          disabled={!borrador.trim() || enviando}
                          className="flex h-9 items-center gap-2 rounded-full bg-[#004a99] px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {enviando ? <Loader2 size={14} className="animate-spin" /> : <SendHorizontal size={14} />}
                          Enviar
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                    {comentarios.length === 0 ? (
                      <p className="text-xs font-medium text-slate-400">No hay comentarios sobre esta venta.</p>
                    ) : (
                      <ul className="space-y-2">
                        {comentarios.map((c) => (
                          <li key={c.id} className="rounded-lg border-b border-slate-100 pb-2 last:border-b-0 dark:border-slate-800">
                            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                              {c.autor} · {c.fecha}
                            </p>
                            <p className="mt-0.5 whitespace-pre-wrap break-words text-xs font-medium text-slate-800 dark:text-slate-100">{c.texto}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </Seccion>
            </div>

            <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-[#004a99]/20 px-6 py-4 dark:border-slate-800">
              {intentado && errores.size > 0 && (
                <p role="alert" className="mr-auto flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300">
                  <AlertCircle size={14} />
                  Completa los campos marcados en rojo.
                </p>
              )}
              {errorGuardado && (
                <p role="alert" className="mr-auto flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300">
                  <AlertCircle size={14} />
                  {errorGuardado}
                </p>
              )}
              <button
                type="button"
                onClick={onClose}
                disabled={guardando}
                className="flex h-10 items-center rounded-full border border-[#004a99] bg-white px-4 text-[11px] font-black uppercase text-[#004a99] shadow-sm transition-colors hover:bg-[#004a99]/10 dark:border-[#5c9dff] dark:bg-slate-900 dark:text-[#5c9dff] dark:hover:bg-slate-800"
              >
                {soloLectura ? "Cerrar" : "Cancelar"}
              </button>
              {!soloLectura && (
                <button
                  type="button"
                  onClick={() => void guardar()}
                  disabled={guardando || pendiente !== null}
                  className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-5 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {guardando && <Loader2 size={14} className="animate-spin" />}
                  {modoEnvio ? (guardando ? "Enviando…" : "Enviar Venta") : guardando ? "Guardando…" : "Guardar venta"}
                </button>
              )}
            </footer>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Seccion({ titulo, inerte = false, children }: { titulo: string; inerte?: boolean; children: ReactNode }) {
  return (
    <section className="mb-4 overflow-hidden border-y border-[#004a99]/20 bg-white first:mt-0 dark:border-slate-800 dark:bg-slate-900">
      <h3 className="bg-[#004a99] px-5 py-2 text-[11px] font-black uppercase tracking-widest text-white">{titulo}</h3>
      <div inert={inerte} className="grid grid-cols-1 gap-x-3 gap-y-3 p-5 md:grid-cols-6">
        {children}
      </div>
    </section>
  );
}

function Campo({
  etiqueta,
  obligatorio = false,
  error = false,
  ayuda,
  className,
  children,
}: {
  etiqueta: string;
  obligatorio?: boolean;
  error?: boolean;
  ayuda?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0", error && "[&_button[aria-haspopup]]:border-rose-400", className)}>
      <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-[#004a99] dark:text-[#5c9dff]">
        {etiqueta}
        {obligatorio && <span className="ml-0.5 text-rose-500">*</span>}
      </span>
      {children}
      {error && ayuda && <span className="mt-1 block text-[10px] font-semibold text-rose-600 dark:text-rose-300">{ayuda}</span>}
    </div>
  );
}
