import { useState, useEffect } from "react";
import { comisionService } from "../services/comisionService";
import type {
  Venta,
  EstadoVentaBackend,
  Campana,
} from "@/types/comision.types";
import type { UserRole } from "@/types/auth.types";

const FORM_INICIAL = {
  dni_cliente: "",
  nombre_cliente: "",
  id_campana: null as string | null,
  estado: "firmado" as EstadoVentaBackend,
};

export function useFormComision(role?: UserRole, onSuccess?: () => void) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSaleId, setEditingSaleId] = useState<string | null>(null);
  const [formData, setFormData] = useState(FORM_INICIAL);
  const [campanas, setCampanas] = useState<Campana[]>([]);
  const [saving, setSaving] = useState(false);
  const [idEmpleadoTarget, setIdEmpleadoTarget] = useState<string | null>(null);

  useEffect(() => {
    comisionService
      .getCampanas()
      .then(setCampanas)
      .catch((err) => console.error("Error cargando campañas:", err));
  }, []);

  const resetForm = () => {
    setFormData(FORM_INICIAL);
    setEditingSaleId(null);
    setIdEmpleadoTarget(null);
  };

  const openNew = (idEmpleado?: string) => {
    resetForm();
    if (idEmpleado) setIdEmpleadoTarget(idEmpleado);
    setIsModalOpen(true);
  };

  const openEdit = (venta: Venta) => {
    setEditingSaleId(venta.id);
    setFormData({
      dni_cliente: venta.dni_cliente,
      nombre_cliente: venta.nombre_cliente,
      id_campana: venta.campana?.id ?? null,
      estado: venta.estado,
    });
    setIsModalOpen(true);
  };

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
        id_campana: formData.id_campana ? Number(formData.id_campana) : null,
        estado: formData.estado,
      };
      if (editingSaleId) {
        await comisionService.actualizarVenta(editingSaleId, payload);
      } else if (idEmpleadoTarget && role === "supervisor") {
        await comisionService.crearVentaParaAsesor(idEmpleadoTarget, payload);
      } else if (idEmpleadoTarget && role === "admin") {
        await comisionService.crearVentaParaCualquierAsesor(
          idEmpleadoTarget,
          payload,
        );
      } else {
        await comisionService.crearVenta(payload);
      }
      setIsModalOpen(false);
      resetForm();
      onSuccess?.();
    } catch (error: any) {
      console.error("Error guardando venta:", error.response?.data || error);
      alert("Error al guardar la venta. Intente nuevamente.");
    } finally {
      setSaving(false);
    }
  };

  const setField = (field: keyof typeof formData, value: string | null) => {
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
