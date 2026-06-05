import { useState } from "react";
import { Venta, EstadoVenta } from "@/types/comision.types";
import { comisionService } from "../services/comisionService";

export function useFormComision(onSuccess?: () => void) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSaleId, setEditingSaleId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    dni: "",
    nombre: "",
    campana: "",
    operadorDonante: "",
    operadorContrata: "",
    estado: "FIRMADO" as EstadoVenta,
  });

  const resetForm = () => {
    setFormData({
      dni: "",
      nombre: "",
      campana: "",
      operadorDonante: "",
      operadorContrata: "",
      estado: "FIRMADO",
    });
    setEditingSaleId(null);
  };

  const openNew = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEdit = (venta: Venta) => {
    setEditingSaleId(venta.id);
    setFormData({
      dni: venta.dniCliente,
      nombre: venta.nombreCliente,
      campana: venta.campana,
      operadorDonante: venta.operadorDonante,
      operadorContrata: venta.operadorContrata,
      estado: venta.estado,
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.dni || !formData.nombre || !formData.campana) {
      alert("Por favor completa los campos obligatorios.");
      return;
    }

    const payload: Partial<Venta> = {
      ...formData,
      dniCliente: formData.dni,
      nombreCliente: formData.nombre,
      fechaVenta: new Date().toISOString().split('T')[0],
    };

    const result = await comisionService.saveVenta(payload);
    if (result.success) {
      setIsModalOpen(false);
      onSuccess?.();
    }
  };

  // CORREGIDO: Tipado estricto keyof typeof formData en lugar de string
  const setField = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return {
    isModalOpen,
    setIsModalOpen,
    formData,
    setField,
    editingSaleId,
    openNew,
    openEdit,
    handleSave
  };
}