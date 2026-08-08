import { useState, useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { tareasService, CrearTareaPayload } from '../services/tareasService';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/tareas';

export const useTareas = (userId: number | undefined) => {
  const [tareas, setTareas] = useState<any[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);

  // 1. Fetch de tareas iniciales
  const cargarTareas = useCallback(async () => {
    if (!userId) return;
    try {
      setCargando(true);
      const data = await tareasService.obtenerMisTareas(userId);
      setTareas(data);
    } catch (error) {
      console.error('Error al cargar tareas:', error);
    } finally {
      setCargando(false);
    }
  }, [userId]);

  useEffect(() => {
    cargarTareas();
  }, [cargarTareas]);

  // 2. Conexión WebSocket en tiempo real
  useEffect(() => {
    if (!userId) return;

    const socket: Socket = io(SOCKET_URL, {
      query: { userId: userId.toString() },
      transports: ['websocket'],
    });

    socket.on('tarea_asignada', (nuevaTarea) => {
      setTareas((prev) => [nuevaTarea, ...prev]);
    });

    socket.on('tarea_actualizada', (tareaModificada) => {
      setTareas((prev) =>
        prev.map((t) => (t.id === tareaModificada.id ? tareaModificada : t))
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [userId]);

  // 3. Handlers para modales
  const crearTarea = async (payload: Omit<CrearTareaPayload, 'id_creador'>) => {
    if (!userId) return;
    return await tareasService.crearTarea({ ...payload, id_creador: userId });
  };

  const actualizarTarea = async (idTarea: number, progreso: number, estado?: string) => {
    if (!userId) return;
    return await tareasService.actualizarTarea(idTarea, userId, progreso, estado);
  };

  return {
    tareas,
    cargando,
    recargarTareas: cargarTareas,
    crearTarea,
    actualizarTarea,
  };
};