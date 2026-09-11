import { useState } from "react";
import type { Empleado } from "@/types/empleado.types";

export type EmpleadoFormType = "normal" | "practicante" | "supervisor" | "admin";

export interface EmpleadoChild {
  id: number;
  nombre: string;
  apellidos: string;
  tipoDocumento: string;
  edad: string;
  dni: string;
}

export interface EmpleadoFormState {
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  usuarioRed: string;
  cargo: string;
  horario: string;
  password: string;
  confirmPassword: string;
  documentoTipo: string;
  numeroDocumento: string;
  email: string;
  telefono: string;
  direccion: string;
  nacionalidad: string;
  distrito: string;
  banco: string;
  cci: string;
  numeroCuenta: string;
  institucion: string;
  carrera: string;
  ciclo: string;
  practicaInicio: string;
  practicaFin: string;
  hijos: EmpleadoChild[];
  photo: string;
}

const hijoVacio = (): EmpleadoChild => ({
  id: Date.now(),
  nombre: "",
  apellidos: "",
  tipoDocumento: "DNI",
  edad: "",
  dni: "",
});

const defaultValues: EmpleadoFormState = {
  nombres: "",
  apellidos: "",
  fechaNacimiento: "",
  usuarioRed: "",
  cargo: "",
  horario: "",
  password: "",
  confirmPassword: "",
  documentoTipo: "DNI",
  numeroDocumento: "",
  email: "",
  telefono: "",
  direccion: "",
  nacionalidad: "",
  distrito: "",
  banco: "",
  cci: "",
  numeroCuenta: "",
  institucion: "",
  carrera: "",
  ciclo: "",
  practicaInicio: "",
  practicaFin: "",
  hijos: [hijoVacio()],
  photo: "",
};

function normalizeEmployeeType(type?: string): EmpleadoFormType {
  if (!type) return "normal";
  const t = type.toLowerCase();
  if (t.includes("practicante")) return "practicante";
  if (t.includes("admin")) return "admin";
  if (t.includes("supervisor") || t.includes("super"))
    return "supervisor";
  return "normal";
}

function splitName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) {
    return { nombres: parts[0] || "", apellidos: "" };
  }
  if (parts.length >= 4) {
    return {
      nombres: parts.slice(0, parts.length - 2).join(" "),
      apellidos: parts.slice(parts.length - 2).join(" "),
    };
  }
  return {
    nombres: parts[0],
    apellidos: parts.slice(1).join(" "),
  };
}

export function useEmpleadoForm(
  initialEmpleado?: Empleado | null,
  defaultEmployeeType: EmpleadoFormType = "normal"
) {
  const safeInitial = (initialEmpleado ?? {}) as Partial<EmpleadoFormState> & {
    nombres?: string;
    apellidos?: string;
  };
  const [employeeType, setEmployeeType] = useState<EmpleadoFormType>(
    initialEmpleado
      ? normalizeEmployeeType(initialEmpleado.type)
      : defaultEmployeeType
  );

  const [formValues, setFormValues] = useState<EmpleadoFormState>(() => {
    const split = splitName(initialEmpleado?.name || "");
    return {
      ...defaultValues,
      nombres: safeInitial.nombres || split.nombres,
      apellidos: safeInitial.apellidos || split.apellidos,
      cargo: initialEmpleado?.role || "",
      horario: initialEmpleado?.horario || "",
      usuarioRed: safeInitial.usuarioRed || "",
      email: safeInitial.email || "",
      telefono: safeInitial.telefono || "",
      direccion: safeInitial.direccion || "",
      nacionalidad: safeInitial.nacionalidad || "",
      distrito: safeInitial.distrito || "",
      banco: safeInitial.banco || "",
      cci: safeInitial.cci || "",
      numeroCuenta: safeInitial.numeroCuenta || "", 
      institucion: safeInitial.institucion || "",
      carrera: safeInitial.carrera || "",
      ciclo: safeInitial.ciclo || "",
      practicaInicio: safeInitial.practicaInicio || "",
      practicaFin: safeInitial.practicaFin || "",
      photo: safeInitial.photo || "",
      hijos: safeInitial.hijos?.length
        ? safeInitial.hijos.map((c) => ({
            ...c,
            tipoDocumento: c.tipoDocumento || "DNI",
            id: c.id || Date.now(),
          }))
        : defaultValues.hijos,
    };
  });

  const [isPadreMadre, setIsPadreMadre] = useState(
    Boolean(safeInitial.hijos?.length)
  );

  const setField = <K extends keyof EmpleadoFormState>(
    field: K,
    value: EmpleadoFormState[K]
  ) => setFormValues((prev) => ({ ...prev, [field]: value }));

  const updateChild = (id: number, field: keyof EmpleadoChild, value: string) =>
    setFormValues((prev) => ({
      ...prev,
      hijos: prev.hijos.map((c) =>
        c.id === id ? { ...c, [field]: value } : c
      ),
    }));

  const addChild = () =>
    setFormValues((prev) => ({ ...prev, hijos: [...prev.hijos, hijoVacio()] }));

  const removeChild = () =>
    setFormValues((prev) => ({
      ...prev,
      hijos: prev.hijos.length > 1 ? prev.hijos.slice(0, -1) : prev.hijos,
    }));

  return {
    employeeType,
    setEmployeeType,
    formValues,
    setField,
    isPadreMadre,
    setIsPadreMadre,
    addChild,
    removeChild,
    updateChild,
  };
}