import { useState, useCallback, useMemo, useEffect } from "react";
import { formulariosService } from "../services/formulariosService";
import type {
  CatalogoKey,
  CatalogosFormularios,
  CatalogoMeta,
  OptionItem,
} from "@/types/catalogo.types";

interface BackendCatalogoItem {
  id: string | number;
  nombre: string;
  descripcion?: string | null;
}

export function useFormularios() {
  const [data, setData] = useState<CatalogosFormularios>({
    campanas: [],
    roles: [],
  });
  const [catalogosMeta, setCatalogosMeta] = useState<CatalogoMeta[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [categoria, setCategoria] = useState<CatalogoKey>("campanas");
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    async function fetchCatalogos() {
      try {
        setIsLoading(true);

        const [meta, campanasRaw, rolesRaw] = await Promise.all([
          Promise.resolve(formulariosService.getCatalogosMeta()),
          formulariosService.getCampanas(),
          formulariosService.getRoles(),
        ]);

        const mappedData: CatalogosFormularios = {
          campanas: (campanasRaw as any[]).map((c) => ({
            id: Number(c.id),
            name: c.nombre,
            description: c.descripcion || undefined,
          })),
          roles: (rolesRaw as any[]).map((r) => ({
            id: Number(r.id),
            name: r.nombre,
            description: r.descripcion || undefined,
          })),
        };

        setCatalogosMeta(meta);
        setData(mappedData);
      } catch (error) {
        console.error("Error crítico cargando catálogos:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchCatalogos();
  }, []);

  const currentOptions = useMemo<OptionItem[]>(
    () => data[categoria] || [],
    [data, categoria],
  );

  const currentMeta = useMemo<CatalogoMeta | undefined>(
    () =>
      catalogosMeta.find((item) => item.key === categoria) ?? catalogosMeta[0],
    [catalogosMeta, categoria],
  );

  const addOption = useCallback(
    async (name: string) => {
      if (!name.trim()) return;
      try {
        const endpoint = categoria === "campanas" ? "/campanas" : "/roles";

        // ✅ CASTING A UNKNOWN LUEGO A BACKENDCATALOGOITEM
        const nuevoItemRaw = (await formulariosService.createCatalogoItem(
          endpoint,
          { name },
        )) as unknown as BackendCatalogoItem;

        const nuevoItem: OptionItem = {
          id: Number(nuevoItemRaw.id),
          name: nuevoItemRaw.nombre || name,
          description: nuevoItemRaw.descripcion || undefined,
        };

        setData((prev) => ({
          ...prev,
          [categoria]: [...(prev[categoria] || []), nuevoItem],
        }));
      } catch (error) {
        console.error(`Error creando ${categoria}:`, error);
        throw error;
      }
    },
    [categoria],
  );

  const deleteOption = useCallback(
    async (id: number) => {
      try {
        const endpoint =
          categoria === "campanas" ? `/campanas/${id}` : `/roles/${id}`;
        await formulariosService.deleteCatalogoItem(endpoint);
        setData((prev) => ({
          ...prev,
          [categoria]: (prev[categoria] || []).filter((o) => o.id !== id),
        }));
      } catch (error) {
        console.error(`Error eliminando ${categoria}:`, error);
        throw error;
      }
    },
    [categoria],
  );

  const updateOption = useCallback(
    async (id: number, newName: string) => {
      if (!newName.trim()) return;
      try {
        const endpoint =
          categoria === "campanas" ? `/campanas/${id}` : `/roles/${id}`;

        const updatedItemRaw = (await formulariosService.updateCatalogoItem(
          endpoint,
          { name: newName },
        )) as unknown as BackendCatalogoItem;

        const updatedItem: OptionItem = {
          id: Number(updatedItemRaw.id),
          name: updatedItemRaw.nombre || newName,
          description: updatedItemRaw.descripcion || undefined,
        };

        setData((prev) => ({
          ...prev,
          [categoria]: (prev[categoria] || []).map((o) =>
            o.id === id ? updatedItem : o,
          ),
        }));
        setEditingId(null);
      } catch (error) {
        console.error(`Error actualizando ${categoria}:`, error);
        throw error;
      }
    },
    [categoria],
  );

  const reorderOptions = useCallback(
    (draggedId: number, targetId: number) => {
      setData((prev) => {
        const list = [...(prev[categoria] || [])];
        const draggedIndex = list.findIndex((o) => o.id === draggedId);
        const targetIndex = list.findIndex((o) => o.id === targetId);
        if (draggedIndex === -1 || targetIndex === -1) return prev;
        const [draggedItem] = list.splice(draggedIndex, 1);
        list.splice(targetIndex, 0, draggedItem);
        return { ...prev, [categoria]: list };
      });
    },
    [categoria],
  );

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
    reorderOptions,
    isLoading,
  };
}
