"use client";

import { useState, useEffect } from "react";
import { comisionService } from "../services/comisionService";
import type {
  Venta,
  EstadoVentaBackend,
  Campana,
} from "@/types/comision.types";
import type { UserRole } from "@/types/auth.types";

// Estado inicial del formulario de venta.
const FORM_INICIAL = {
  dni_cliente: "",
  nombre_cliente: "",
  id_campana: null as number | null,
  estado: "firmado" as EstadoVentaBackend,
};

// Hook que maneja el estado del formulario de crear/editar venta.
// Recibe el rol para saber qué endpoint usar al crear.
export function useFormComision(role?: UserRole, onSuccess?: () => void) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSaleId, setEditingSaleId] = useState<string | null>(null);
  const [formData, setFormData] = useState(FORM_INICIAL);
  const [campanas, setCampanas] = useState<Campana[]>([]);
  const [saving, setSaving] = useState(false);
  // ID del asesor para quien se crea la venta (supervisor/admin)
  const [idEmpleadoTarget, setIdEmpleadoTarget] = useState<string | null>(null);

  // Carga las campañas al montar el hook.
  useEffect(() => {
    comisionService
      .getCampanas()
      .then(setCampanas)
      .catch((err) => console.error("Error cargando campañas:", err));
  }, []);

  // Resetea el formulario a su estado inicial.
  const resetForm = () => {
    setFormData(FORM_INICIAL);
    setEditingSaleId(null);
    setIdEmpleadoTarget(null);
  };

  // Abre el modal para crear una nueva venta.
  // Si idEmpleado se pasa, es porque supervisor/admin crea para otro asesor.
  const openNew = (idEmpleado?: string) => {
    resetForm();
    if (idEmpleado) setIdEmpleadoTarget(idEmpleado);
    setIsModalOpen(true);
  };

  // Abre el modal para editar una venta existente.
  const openEdit = (venta: Venta) => {
    setEditingSaleId(venta.id);
    setFormData({
      dni_cliente: venta.dni_cliente,
      nombre_cliente: venta.nombre_cliente,
      id_campana: null,
      estado: venta.estado,
    });
    setIsModalOpen(true);
  };

  // Guarda la venta según el rol y si es creación o edición.
  // Empleado crea para sí, supervisor/admin crea para el asesor seleccionado.
  const handleSave = async () => {
    if (!formData.dni_cliente.trim() || !formData.nombre_cliente.trim()) {
      alert("DNI y Nombre del cliente son obligatorios.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        dni_cliente: formData.dni_cliente,
        nombre_cliente: formData.nombre_cliente,
        id_campana: formData.id_campana,
        estado: formData.estado,
      };

      if (editingSaleId) {
        // Editar venta existente (solo supervisor/admin)
        await comisionService.actualizarVenta(editingSaleId, payload);
      } else if (idEmpleadoTarget && role === "supervisor") {
        // Supervisor crea para un asesor de su equipo
        await comisionService.crearVentaParaAsesor(idEmpleadoTarget, payload);
      } else if (idEmpleadoTarget && role === "admin") {
        // Admin crea para cualquier asesor
        await comisionService.crearVentaParaCualquierAsesor(
          idEmpleadoTarget,
          payload,
        );
      } else {
        // Empleado crea para sí mismo
        await comisionService.crearVenta(payload);
      }

      setIsModalOpen(false);
      resetForm();
      onSuccess?.();
    } catch (error) {
      console.error("Error guardando venta:", error);
      alert("Error al guardar la venta. Intente nuevamente.");
    } finally {
      setSaving(false);
    }
  };

  // Actualiza un campo específico del formulario.
  const setField = (
    field: keyof typeof formData,
    value: string | number | null,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return {
    isModalOpen,
    setIsModalOpen,
    formData,
    setField,
    editingSaleId,
    saving,
    campanas,
    idEmpleadoTarget,
    openNew,
    openEdit,
    handleSave,
  };
}
