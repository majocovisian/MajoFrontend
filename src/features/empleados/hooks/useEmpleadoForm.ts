import { useEffect, useState } from "react";
import type { Empleado } from "@/types/empleado.types";

export type EmpleadoFormType = "normal" | "practicante" | "supervisor";

export interface EmpleadoChild {
  id: number;
  nombre: string;
  edad: string;
  dni: string;
}

export interface EmpleadoFormState {
  nombres: string;
  apellidos: string;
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
  pais: string;
  ciudad: string;
  banco: string;
  cci: string;
  institucion: string;
  carrera: string;
  practicaInicio: string;
  hijos: EmpleadoChild[];
  photo: string;
}

const defaultValues: EmpleadoFormState = {
  nombres: "",
  apellidos: "",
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
  pais: "",
  ciudad: "",
  banco: "",
  cci: "",
  institucion: "",
  carrera: "",
  practicaInicio: "",
  hijos: [{ id: Date.now(), nombre: "", edad: "", dni: "" }],
  photo: "",
};

function normalizeEmployeeType(type?: string): EmpleadoFormType {
  if (!type) return "normal";
  const t = type.toLowerCase();
  if (t.includes("practicante")) return "practicante";
  if (t.includes("supervisor") || t.includes("super") || t.includes("admin")) return "supervisor";
  return "normal";
}

function splitName(name: string) {
  const parts = name.trim().split(" ");
  return {
    nombres: parts.slice(0, 1).join(" ") || "",
    apellidos: parts.slice(1).join(" ") || "",
  };
}

export function useEmpleadoForm(initialEmpleado?: Empleado | null) {
  const safeInitial = (initialEmpleado ?? {}) as Partial<EmpleadoFormState>;

  const [employeeType, setEmployeeType] = useState<EmpleadoFormType>(normalizeEmployeeType(initialEmpleado?.type));
  const [formValues, setFormValues] = useState<EmpleadoFormState>(() => ({
    ...defaultValues,
    ...splitName(initialEmpleado?.name || ""),
    cargo: initialEmpleado?.role || "",
    horario: initialEmpleado?.horario || "",
    usuarioRed: safeInitial.usuarioRed || "",
    email: safeInitial.email || "",
    direccion: safeInitial.direccion || "",
    pais: safeInitial.pais || "",
    ciudad: safeInitial.ciudad || "",
    banco: safeInitial.banco || "",
    cci: safeInitial.cci || "",
    institucion: safeInitial.institucion || "",
    carrera: safeInitial.carrera || "",
    practicaInicio: safeInitial.practicaInicio || "",
    hijos: safeInitial.hijos?.length ? safeInitial.hijos.map((child) => ({ ...child, id: child.id || Date.now() })) : defaultValues.hijos,
  }));
  const [isPadreMadre, setIsPadreMadre] = useState(Boolean(safeInitial.hijos?.length));

  useEffect(() => {
    const safeData = (initialEmpleado ?? {}) as Partial<EmpleadoFormState>;
    setEmployeeType(normalizeEmployeeType(initialEmpleado?.type));
    setFormValues({
      ...defaultValues,
      ...splitName(initialEmpleado?.name || ""),
      cargo: initialEmpleado?.role || "",
      horario: initialEmpleado?.horario || "",
      usuarioRed: safeData.usuarioRed || "",
      email: safeData.email || "",
      direccion: safeData.direccion || "",
      pais: safeData.pais || "",
      ciudad: safeData.ciudad || "",
      banco: safeData.banco || "",
      cci: safeData.cci || "",
      institucion: safeData.institucion || "",
      carrera: safeData.carrera || "",
      practicaInicio: safeData.practicaInicio || "",
      photo: safeData.photo || "",
      hijos: safeData.hijos?.length ? safeData.hijos.map((child) => ({ ...child, id: child.id || Date.now() })) : defaultValues.hijos,
    });
    setIsPadreMadre(Boolean(safeData.hijos?.length));
  }, [initialEmpleado]);

  const setField = <K extends keyof EmpleadoFormState>(field: K, value: EmpleadoFormState[K]) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const updateChild = (id: number, field: keyof EmpleadoChild, value: string) => {
    setFormValues((prev) => ({
      ...prev,
      hijos: prev.hijos.map((child) =>
        child.id === id ? { ...child, [field]: value } : child
      ),
    }));
  };

  const addChild = () => {
    setFormValues((prev) => ({
      ...prev,
      hijos: [...prev.hijos, { id: Date.now(), nombre: "", edad: "", dni: "" }],
    }));
  };

  const removeChild = () => {
    setFormValues((prev) => ({
      ...prev,
      hijos: prev.hijos.length > 1 ? prev.hijos.slice(0, -1) : prev.hijos,
    }));
  };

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
