import { useState } from "react";
import { ShiftState, EmployeeAttendanceState } from "@/types/asistencia.types";
import { asistenciaService } from "../services/asistenciaService";

export function useRegistroAsistencia(initialState?: EmployeeAttendanceState) {
  const [state, setState] = useState<EmployeeAttendanceState>(initialState || {
    shiftState: 'NOT_STARTED',
    entradaStamp: null,
    salidaStamp: null,
    breakTime: 0,
    lunchTime: 0,
    bathTime: 0,
    history: []
  });

  const updateState = (newState: Partial<EmployeeAttendanceState>) => {
    setState(prev => ({ ...prev, ...newState }));
  };

  const addHistoryEntry = (type: string, time: string, duration?: string) => {
    setState(prev => ({
      ...prev,
      history: [...prev.history, { type, time, duration }]
    }));
  };

  const handleMarkEntry = (type: ShiftState, stamp: string) => {
    // Lógica básica de transición de estados
    updateState({ shiftState: type });
    addHistoryEntry(type, stamp);
    
    if (type === 'WORKING' && !state.entradaStamp) {
      updateState({ entradaStamp: stamp });
    } else if (type === 'ENDED') {
      updateState({ salidaStamp: stamp });
    }

    // Persistencia simulada
    asistenciaService.marcarAsistencia({
       empleadoId: 0, // Id del usuario actual (a obtener de auth)
       horaEntrada: type === 'WORKING' ? stamp : state.entradaStamp || undefined,
       horaSalida: type === 'ENDED' ? stamp : undefined
    });
  };

  return {
    state,
    handleMarkEntry
  };
}
