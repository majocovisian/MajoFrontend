"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { borrarBorrador, guardarBorrador, leerBorrador } from "../lib/borradorBase";
import { CargaCanceladaError, extensionDe, leerExcelBase, validarArchivo } from "../lib/leerExcelBase";
import { detectarRepetidos, normalizarNumero, separarInvalidos, type RegistroRepetido } from "../lib/repetidos";
import { basesService, mensajeError, type RegistroAsignarDto } from "../services/basesService";
import type { AsesorBase, BaseCargada, ProgresoCarga, RegistroBase } from "../types/bases.types";

const formato = (n: number) => n.toLocaleString("es-ES");

export type ResultadoExito = { cantidad: number; asesores: number; pendientes: number };

function persistir(idUsuario: string, base: BaseCargada | null) {
  if (base && base.registros.length > 0) void guardarBorrador(idUsuario, base);
  else void borrarBorrador(idUsuario);
}

function aDto(registro: RegistroBase): RegistroAsignarDto {
  const opcional = (valor: string) => valor || undefined;
  return {
    numero: registro.numero,
    dni: opcional(registro.dni),
    nombre: opcional(registro.nombre),
    fibra: opcional(registro.fibra),
    operador: opcional(registro.operador),
    fecha_planificacion: registro.fecha ? registro.fecha.toISOString().slice(0, 19) : undefined,
    fecha_texto: registro.fecha ? undefined : opcional(registro.fechaTexto),
    id_estado: registro.estado ? Number(registro.estado) : undefined,
    observaciones: opcional(registro.observaciones),
    nombre_archivo: opcional(registro.archivo),
  };
}

export function useCargaBase(idUsuario: string | null) {
  const [base, setBase] = useState<BaseCargada | null>(null);
  const [progreso, setProgreso] = useState<ProgresoCarga | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [omitidos, setOmitidos] = useState<{ archivo: string; repetidos: RegistroRepetido[] } | null>(null);
  const [exito, setExito] = useState<ResultadoExito | null>(null);
  const controlador = useRef<AbortController | null>(null);
  const [restaurando, setRestaurando] = useState(true);
  const restaurado = useRef<string | null>(null);

  useEffect(() => {
    if (!idUsuario) return;
    let vigente = true;
    restaurado.current = null;
    setRestaurando(true);
    leerBorrador(idUsuario).then((guardada) => {
      if (!vigente) return;
      setBase(guardada);
      restaurado.current = idUsuario;
      setRestaurando(false);
      if (guardada) {
        toast.info(`Se recuperó tu base en curso: ${formato(guardada.registros.length)} registros sin asignar`);
      }
    });
    return () => {
      vigente = false;
    };
  }, [idUsuario]);

  const pendiente = useRef<{ idUsuario: string; base: BaseCargada | null } | null>(null);

  useEffect(() => {
    if (!idUsuario || restaurado.current !== idUsuario) return;
    pendiente.current = { idUsuario, base };
    const temporizador = setTimeout(() => {
      pendiente.current = null;
      persistir(idUsuario, base);
    }, 400);
    return () => clearTimeout(temporizador);
  }, [base, idUsuario]);

  useEffect(
    () => () => {
      if (pendiente.current) persistir(pendiente.current.idUsuario, pendiente.current.base);
    },
    [],
  );

  const descartar = useCallback(() => {
    controlador.current?.abort();
    setBase(null);
    setOmitidos(null);
    setExito(null);
    setError(null);
    if (idUsuario) void borrarBorrador(idUsuario);
  }, [idUsuario]);

  const cargar = useCallback(
    async (archivo: File) => {
      const invalido = validarArchivo(archivo);
      if (invalido) {
        setError(invalido);
        return false;
      }

      controlador.current?.abort();
      const actual = new AbortController();
      controlador.current = actual;
      setError(null);
      setExito(null);
      setProgreso({
        nombreArchivo: archivo.name,
        extension: extensionDe(archivo.name).replace(".", "").toUpperCase(),
        leidos: 0,
        total: 0,
        fase: "leyendo",
      });

      try {
        const leidos = await leerExcelBase(archivo, {
          signal: actual.signal,
          onTotal: (total) => setProgreso((previo) => (previo ? { ...previo, total } : previo)),
          onProgreso: (n) => setProgreso((previo) => (previo ? { ...previo, leidos: n } : previo)),
        });
        if (actual.signal.aborted) return false;

        const normalizados = leidos.map((r) => ({ ...r, numero: normalizarNumero(r.numero) }));
        const existentes = base?.registros ?? [];
        const { validos, invalidos } = separarInvalidos(normalizados);
        const repetidosLocales = detectarRepetidos(validos, existentes);
        const omitirLocales = new Set(repetidosLocales.map((r) => r.registro));
        const candidatos = validos.filter((r) => !omitirLocales.has(r));

        setProgreso((previo) => (previo ? { ...previo, fase: "verificando" } : previo));
        const enBase = await basesService.verificarNumeros(candidatos.map((r) => r.numero));
        if (actual.signal.aborted) return false;

        const porNumero = new Map(enBase.map((e) => [e.numero, e]));
        const repetidosBase: RegistroRepetido[] = candidatos.flatMap((registro) => {
          const existente = porNumero.get(registro.numero);
          return existente
            ? [{ registro, motivo: "en-base" as const, coincidencia: { dni: existente.dni, asesor: existente.asesor } }]
            : [];
        });
        const omitirBase = new Set(repetidosBase.map((r) => r.registro));
        const nuevos = candidatos.filter((r) => !omitirBase.has(r));
        const todosOmitidos = [...invalidos, ...repetidosLocales, ...repetidosBase];

        setOmitidos(todosOmitidos.length > 0 ? { archivo: archivo.name, repetidos: todosOmitidos } : null);

        if (nuevos.length === 0) {
          toast.warning(`No se agregó ningún registro de ${archivo.name}: todos se omitieron.`);
          return false;
        }

        if (todosOmitidos.length > 0) {
          toast.warning(
            `Se agregaron ${formato(nuevos.length)} registros de ${archivo.name} · ${formato(todosOmitidos.length)} omitidos`,
          );
        } else if (base) {
          toast.success(`Se agregaron ${formato(nuevos.length)} registros de ${archivo.name}`);
        }

        const desplazamiento = existentes.reduce((max, r) => Math.max(max, r.fila), 0);
        const renumerados = nuevos.map((r, i) => ({ ...r, fila: desplazamiento + i + 1 }));
        setBase((previa) =>
          previa
            ? { archivos: [...previa.archivos, archivo.name], registros: [...previa.registros, ...renumerados] }
            : { archivos: [archivo.name], registros: renumerados },
        );
        return true;
      } catch (e) {
        if (!(e instanceof CargaCanceladaError) && !actual.signal.aborted) {
          setError(
            e instanceof Error && !("response" in e)
              ? e.message
              : mensajeError(e, "No se pudo comprobar los números en la base. Inténtalo de nuevo."),
          );
        }
        return false;
      } finally {
        if (controlador.current === actual) {
          controlador.current = null;
          setProgreso(null);
        }
      }
    },
    [base],
  );

  const cancelar = useCallback(() => {
    controlador.current?.abort();
    controlador.current = null;
    setProgreso(null);
  }, []);

  const actualizarRegistro = useCallback((fila: number, cambios: Partial<Omit<RegistroBase, "fila">>) => {
    setBase((previa) =>
      previa
        ? { ...previa, registros: previa.registros.map((r) => (r.fila === fila ? { ...r, ...cambios } : r)) }
        : previa,
    );
  }, []);

  const eliminarRegistro = useCallback((fila: number) => {
    setBase((previa) => (previa ? { ...previa, registros: previa.registros.filter((r) => r.fila !== fila) } : previa));
  }, []);

  const cambiarEstado = useCallback(
    (fila: number, estado: string | null) => actualizarRegistro(fila, { estado }),
    [actualizarRegistro],
  );

  const asignar = useCallback(
    async (reparto: { asesor: AsesorBase; cantidad: number }[]) => {
      if (!base) return;
      const pendientes = base.registros;
      let indice = 0;
      const lotes = reparto.map(({ asesor, cantidad }) => {
        const registros = pendientes.slice(indice, indice + cantidad);
        indice += cantidad;
        return { asesor, registros };
      });

      const resultado = await basesService.asignar(
        lotes.map(({ asesor, registros }) => ({ id_asesor: asesor.id, registros: registros.map(aDto) })),
      );

      const enviados = new Set(lotes.flatMap(({ registros }) => registros.map((r) => r.fila)));
      const rechazados = new Set(resultado.omitidos.map((o) => o.numero));
      const filasRechazadas = pendientes.filter((r) => enviados.has(r.fila) && rechazados.has(r.numero));
      const restantes = base.registros.filter((r) => !enviados.has(r.fila));

      setBase(restantes.length > 0 ? { ...base, registros: restantes } : null);
      setExito({ cantidad: resultado.guardados, asesores: resultado.por_asesor.length, pendientes: restantes.length });
      setOmitidos(
        filasRechazadas.length > 0
          ? {
              archivo: "la asignación",
              repetidos: filasRechazadas.map((registro) => ({ registro, motivo: "en-base" as const })),
            }
          : null,
      );
    },
    [base],
  );

  return {
    asignar,
    base,
    restaurando: Boolean(idUsuario) && restaurando,
    descartar,
    progreso,
    error,
    omitidos,
    cerrarOmitidos: () => setOmitidos(null),
    exito,
    cerrarExito: () => setExito(null),
    limpiarError: () => setError(null),
    cargar,
    cancelar,
    cambiarEstado,
    actualizarRegistro,
    eliminarRegistro,
  };
}
