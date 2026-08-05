// src/features/formularios/hooks/useFormularios.ts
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
  codigo_iso?: string;
  cantidad_caracteres?: number;
  codigo?: string;
}

// ✅ MAPA DE ENDPOINTS DINÁMICO (evita if/else hardcodeados)
const CATALOGO_ENDPOINTS: Record<CatalogoKey, string> = {
  campanas: "/campanas",
  roles: "/catalogos/roles",
  "tipo-empleado": "/catalogos/tipo-empleado",
  nacionalidad: "/catalogos/nacionalidad",
  "doc-identidad": "/catalogos/doc-identidad",
  banco: "/catalogos/banco",
  "tarea-categoria": "/catalogos/tarea-categoria",
  "tipo-noticia": "/catalogos/tipo-noticia",
};

export function useFormularios() {
  // ✅ ESTADO INICIAL CON TODAS LAS CLAVES
  const [data, setData] = useState<CatalogosFormularios>({
    campanas: [],
    roles: [],
    "tipo-empleado": [],
    nacionalidad: [],
    "doc-identidad": [],
    banco: [],
    "tarea-categoria": [],
    "tipo-noticia": [],
  });

  const [catalogosMeta, setCatalogosMeta] = useState<CatalogoMeta[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [categoria, setCategoria] = useState<CatalogoKey>("campanas");
  const [editingId, setEditingId] = useState<number | null>(null);

  // ✅ CARGA PARALELA DE TODOS LOS CATÁLOGOS
  useEffect(() => {
    async function fetchCatalogos() {
      try {
        setIsLoading(true);

        const meta = formulariosService.getCatalogosMeta();

        // Fetch dinámico usando el mapa de endpoints
        const fetchPromises = (
          Object.keys(CATALOGO_ENDPOINTS) as CatalogoKey[]
        ).map(async (key) => {
          const serviceMethod =
            key === "campanas"
              ? formulariosService.getCampanas
              : key === "roles"
                ? formulariosService.getRoles
                : key === "tipo-empleado"
                  ? formulariosService.getTipoEmpleado
                  : key === "nacionalidad"
                    ? formulariosService.getNacionalidad
                    : key === "doc-identidad"
                      ? formulariosService.getDocIdentidad
                      : key === "banco"
                        ? formulariosService.getBanco
                        : key === "tarea-categoria"
                          ? formulariosService.getTareaCategoria
                          : formulariosService.getTipoNoticia;

          const raw = await serviceMethod();
          return {
            key,
            items: (raw as any[]).map((item: BackendCatalogoItem) => ({
              id: Number(item.id),
              name: item.nombre,
              description: item.descripcion || undefined,
            })),
          };
        });

        const [metaResult, ...results] = await Promise.all([
          meta,
          ...fetchPromises,
        ]);

        const mappedData = results.reduce(
          (acc, { key, items }) => ({
            ...acc,
            [key]: items,
          }),
          {} as CatalogosFormularios,
        );

        setCatalogosMeta(metaResult);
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
    () => catalogosMeta.find((m) => m.key === categoria) ?? catalogosMeta[0],
    [catalogosMeta, categoria],
  );

  // ✅ CREATE DINÁMICO
  const addOption = useCallback(
    async (name: string) => {
      if (!name.trim()) return;
      try {
        const endpoint = CATALOGO_ENDPOINTS[categoria];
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

  // ✅ DELETE DINÁMICO
  const deleteOption = useCallback(
    async (id: number) => {
      try {
        const endpoint = CATALOGO_ENDPOINTS[categoria];
        // Pasamos el endpoint base y el ID como segundo argumento
        await formulariosService.deleteCatalogoItem(endpoint, id.toString());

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

  // ✅ UPDATE DINÁMICO
  const updateOption = useCallback(
    async (id: number, newName: string) => {
      if (!newName.trim()) return;
      try {
        const endpoint = CATALOGO_ENDPOINTS[categoria];
        // Pasamos los 3 argumentos requeridos
        const updatedItemRaw = (await formulariosService.updateCatalogoItem(
          endpoint,
          id.toString(),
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
