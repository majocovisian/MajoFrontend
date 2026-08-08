import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
const API_URL = `${API_BASE}/tareas`;

// Función auxiliar para obtener las cabeceras con el token de autenticación
const getAuthHeaders = () => {
  // Reemplaza 'token' por el nombre con el que guardas el JWT (ej: 'token', 'access_token', 'jwt')
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
    },
  };
};

export interface CrearTareaPayload {
  id_creador: number;
  titulo: string;
  id_empleados: number[];
  id_categoria?: number;
  prioridad?: string;
  fecha_vencimiento?: string;
  descripcion?: string;
}

export const tareasService = {
  // POST: /api/tareas
  async crearTarea(payload: CrearTareaPayload) {
    const { data } = await axios.post(API_URL, payload, getAuthHeaders());
    return data;
  },

  // GET: /api/tareas/mis-tareas?id_usuario=X
  async obtenerMisTareas(idUsuario: number) {
    const { data } = await axios.get(`${API_URL}/mis-tareas`, {
      ...getAuthHeaders(),
      params: { id_usuario: String(idUsuario) },
    });
    return data;
  },

  // PATCH: /api/tareas/:id
  async actualizarTarea(idTarea: number, idUsuario: number, progreso: number, estado?: string) {
    const { data } = await axios.patch(
      `${API_URL}/${idTarea}`,
      { id_usuario: idUsuario, progreso, estado },
      getAuthHeaders()
    );
    return data;
  },

  // DELETE: /api/tareas/:id
  async eliminarTarea(idTarea: number) {
    const { data } = await axios.delete(`${API_URL}/${idTarea}`, getAuthHeaders());
    return data;
  },
};