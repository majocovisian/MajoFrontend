import type { Venta, VentaAsesor, VentaComentario } from "@/types/venta.types";

export const VENTAS_COMENTARIOS_MOCK: VentaComentario[] = [
  { id: 5, autor: "Miguel Ángel Torres", rol: "Asesor de ventas", fecha: "Hoy, 03 nov 2026 - 11:42 AM", texto: "Observación: se contactó nuevamente al cliente indicando el requerimiento de cambio de titular en Movistar. Pendiente confirmación de código de asesor." },
  { id: 4, autor: "Abigail Supervisora", rol: "Supervisora de operaciones", fecha: "02 nov 2026 - 04:15 PM", texto: "Revisado por supervisión. El titular registrado en Movistar figura como Luis. Se requiere validar documentación DNI y carta de cesión." },
  { id: 3, autor: "Miguel Ángel Torres", rol: "Asesor de ventas", fecha: "02 nov 2026 - 10:20 AM", texto: "Cliente solicita llamada a partir de las 5:00 PM. No cuenta con recibo a la mano en este momento." },
  { id: 2, autor: "Abigail Supervisora", rol: "Supervisora de operaciones", fecha: "02 nov 2026 - 08:30 AM", texto: "Asignado a Miguel Ángel Torres para primer contacto." },
  { id: 1, autor: "Sistema CRM", rol: "Auditoría", fecha: "02 nov 2026 - 07:09 AM", texto: "Registro creado automáticamente desde bandeja de cancelaciones en campaña Portabilidad.", esSistema: true },
];

export const VENTAS_ASESORES_MOCK: VentaAsesor[] = [
  { id: 1, nombre: "Miguel Ángel Torres", totalClientes: 12 },
  { id: 2, nombre: "Carlos Mendoza", totalClientes: 18 },
  { id: 3, nombre: "Ana Sofía Valencia", totalClientes: 24 },
  { id: 4, nombre: "Diego Ramírez", totalClientes: 9 },
  { id: 5, nombre: "Lucía Paredes", totalClientes: 31 },
  { id: 6, nombre: "David Ríos", totalClientes: 15 },
  { id: 7, nombre: "Valeria Castillo", totalClientes: 7 },
  { id: 8, nombre: "Jorge Salazar", totalClientes: 21 },
];

export const VENTAS_MOCK: Venta[] = [
  { id: 1109604, dni: "72849102K", cliente: "David Ardanaz Espronceda", asesor: "Miguel Ángel Torres", telefonoAsesor: "+34 682 910 248", estado: null, ultimoComentario: "Observación: no cambio de titular en la línea fija", totalComentarios: 3 },
  { id: 1109605, dni: "48102944T", cliente: "María del Carmen Ortiz", asesor: "Carlos Mendoza", telefonoAsesor: "+34 611 405 829", estado: "cancelado", ultimoComentario: "Score denegado en ASNEF", totalComentarios: 1 },
  { id: 1109606, dni: "51928374M", cliente: "Jorge Luis Alarcón Viera", asesor: "Ana Valencia", telefonoAsesor: "+34 690 128 471", estado: "agendado-es", ultimoComentario: "Cliente solicita reprogramación para la próxima semana", totalComentarios: 2 },
  { id: 1109607, dni: "03819273X", cliente: "Ignacio Ruiz de Castro", asesor: "David Ríos", telefonoAsesor: "+34 675 391 002", estado: "instalado", ultimoComentario: "Desistimiento en verificación de voz", totalComentarios: 4 },
  { id: 1109608, dni: "29384756L", cliente: "Lucía Fernández Prieto", asesor: "Miguel Ángel Torres", telefonoAsesor: "+34 622 849 193", estado: "timbra-no-contesta", ultimoComentario: "Error en numeración ICCID SIM", totalComentarios: 1 },
  { id: 1109609, dni: "61029384Z", cliente: "Pedro Sánchez Molina", asesor: "Carlos Mendoza", telefonoAsesor: "+34 644 382 910", estado: "no-quiere-nd", ultimoComentario: "Pendiente adjuntar mandato SEPA", totalComentarios: 2 },
  { id: 1109610, dni: "38475610P", cliente: "Elena Gómez Herrera", asesor: "Ana Valencia", telefonoAsesor: "+34 690 128 471", estado: "estafado-timo", ultimoComentario: "Cliente indica que no reconoce la contratación", totalComentarios: 5 },
  { id: 1109611, dni: "57483920R", cliente: "Raúl Martín Cabrera", asesor: "David Ríos", telefonoAsesor: "+34 675 391 002", estado: "tiene-comercial", ultimoComentario: "Ya atendido por comercial de zona", totalComentarios: 1 },
  { id: 1109612, dni: "19283746S", cliente: "Carmen López Vidal", asesor: "Miguel Ángel Torres", telefonoAsesor: "+34 682 910 248", estado: "no-ingresa-llamada", ultimoComentario: "Tres intentos sin conexión", totalComentarios: 3 },
  { id: 1109613, dni: "84736251Q", cliente: "Antonio Navarro Gil", asesor: "Carlos Mendoza", telefonoAsesor: "+34 611 405 829", estado: null, ultimoComentario: "Pendiente de primera llamada", totalComentarios: 0 },
  { id: 1109614, dni: "92837465H", cliente: "Sofía Romero Pascual", asesor: "Ana Valencia", telefonoAsesor: "+34 690 128 471", estado: "instalado", ultimoComentario: "Instalación confirmada por técnico", totalComentarios: 2 },
  { id: 1109615, dni: "47382910B", cliente: "Manuel Ortega Ramos", asesor: "David Ríos", telefonoAsesor: "+34 675 391 002", estado: "cancelado", ultimoComentario: "Cancelado definitivo por cliente", totalComentarios: 1 },
];
