import { useState, useCallback, useMemo } from "react";
import { formulariosService } from "../services/formulariosService";
import type { CatalogoKey, CatalogosFormularios } from "@/types/catalogo.types";

export function useFormularios() {
  const [data, setData] = useState<CatalogosFormularios>(formulariosService.getCatalogos());
  const [categoria, setCategoria] = useState<CatalogoKey>("cargosColaborador");
  const [editingId, setEditingId] = useState<number | null>(null);
  const catalogosMeta = formulariosService.getCatalogosMeta();

  const currentOptions = useMemo(() => data[categoria] || [], [data, categoria]);
  const currentMeta = useMemo(
    () => catalogosMeta.find((item) => item.key === categoria) ?? catalogosMeta[0],
    [catalogosMeta, categoria]
  );

  const addOption = useCallback((name: string) => {
    if (!name.trim()) return;
    const newId = Date.now();
    setData(prev => ({
      ...prev,
      [categoria]: [...(prev[categoria] || []), { id: newId, name }]
    }));
  }, [categoria]);

  const deleteOption = useCallback((id: number) => {
    setData(prev => ({
      ...prev,
      [categoria]: (prev[categoria] || []).filter(o => o.id !== id)
    }));
  }, [categoria]);

  const updateOption = useCallback((id: number, newName: string) => {
    if (!newName.trim()) return;
    setData(prev => ({
      ...prev,
      [categoria]: (prev[categoria] || []).map(o => o.id === id ? { ...o, name: newName } : o)
    }));
    setEditingId(null);
  }, [categoria]);

  const reorderOptions = useCallback((draggedId: number, targetId: number) => {
    setData(prev => {
      const list = [...(prev[categoria] || [])];
      const draggedIndex = list.findIndex(o => o.id === draggedId);
      const targetIndex = list.findIndex(o => o.id === targetId);
      
      if (draggedIndex === -1 || targetIndex === -1) return prev;

      const [draggedItem] = list.splice(draggedIndex, 1);
      list.splice(targetIndex, 0, draggedItem);

      return { ...prev, [categoria]: list };
    });
  }, [categoria]);

  return {
    categoria,
    setCategoria,
    catalogosMeta,
    currentMeta,
    currentOptions,
    editingId,
    setEditingId,
    addOption,
    deleteOption,
    updateOption,
    reorderOptions
  };
}
