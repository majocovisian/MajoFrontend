import { useState } from "react";
import type { Empleado } from "@/types/empleado.types";

export function useEmpleadoForm(initialEmpleado?: Empleado | null) {
  const [employeeType, setEmployeeType] = useState(
    initialEmpleado?.type === 'Practicante' ? 'practicante' : 'normal'
  );
  const [isPadreMadre, setIsPadreMadre] = useState(false);

  // Aqui irian mas bindings del formulario como handleChange, onSubmit...
  return {
    employeeType,
    setEmployeeType,
    isPadreMadre,
    setIsPadreMadre
  }
}
