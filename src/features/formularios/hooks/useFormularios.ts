import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import {
  formulariosService,
  CATALOGOS_META,
} from "../services/formulariosService";
import { getSocketCatalogos } from "@/lib/socket";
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
  activo?: boolean;
  id_instituto?: string | number | null;
}

const CATALOGO_ENDPOINTS: Record<CatalogoKey, string> = {
  campanas: "/catalogos/campanas",
  roles: "/catalogos/roles",
  "tipo-empleado": "/catalogos/tipo-empleado",
  nacionalidad: "/catalogos/nacionalidad",
  "doc-identidad": "/catalogos/doc-identidad",
  banco: "/catalogos/banco",
  "tarea-categoria": "/catalogos/tarea-categoria",
  "tipo-noticia": "/catalogos/tipo-noticia",
  distrito: "/catalogos/distrito",
  instituto: "/catalogos/instituto",
  carrera: "/catalogos/carrera",
  ciclo: "/catalogos/ciclo",
  planta: "/catalogos/planta",
};

const mapBackendItem = (item: BackendCatalogoItem): OptionItem => ({
  id: Number(item.id),
  name: item.nombre,
  description: item.descripcion || undefined,
  activo: item.activo !== false,
  parentId:
    item.id_instituto !== undefined && item.id_instituto !== null
      ? Number(item.id_instituto)
      : undefined,
});

const estadoInicial: CatalogosFormularios = {
  campanas: [],
  roles: [],
  "tipo-empleado": [],
  nacionalidad: [],
  "doc-identidad": [],
  banco: [],
  "tarea-categoria": [],
  "tipo-noticia": [],
  distrito: [],
  instituto: [],
  carrera: [],
  ciclo: [],
  planta: [],
} as CatalogosFormularios;

export type FiltroEstado = "activos" | "inactivos" | "todos";

export function useFormularios() {
  const [data, setData] = useState<CatalogosFormularios>(estadoInicial);
  const [isLoading, setIsLoading] = useState(true);
  const [categoria, setCategoria] = useState<CatalogoKey>("campanas");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("activos");

  // ✅✅ Ref para evitar race conditions si el componente se desmonta durante fetch
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ✅✅ Fetch inicial: 1 sola llamada paralela a todos los catálogos
  useEffect(() => {
    let cancelado = false;
    setIsLoading(true);

    (async () => {
      const keys = Object.keys(CATALOGO_ENDPOINTS) as CatalogoKey[];
      const results = await Promise.allSettled(
        keys.map(async (key) => {
          const endpoint = CATALOGO_ENDPOINTS[key];
          // ✅ getCatalogo ya normaliza: siempre devuelve array (vacío si falla)
          const items: OptionItem[] = (
            await formulariosService.getCatalogo(endpoint)
          ).map((it: any) => mapBackendItem(it as BackendCatalogoItem));
          return { key, items };
        }),
      );

      if (cancelado || !mountedRef.current) return;

      const mappedData: any = { ...estadoInicial };
      results.forEach((result, index) => {
        const key = keys[index];
        if (result.status === "fulfilled") {
          mappedData[key] = result.value.items;
        } else {
          console.error(
            `[useFormularios] Error cargando "${key}" (${CATALOGO_ENDPOINTS[key]}):`,
            result.reason,
          );
        }
      });

      setData(mappedData);
      setIsLoading(false);
    })();

    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅✅ Socket: actualiza en vivo cuando el admin modifica un catálogo
  useEffect(() => {
    const socket = getSocketCatalogos();
    if (!socket) return;

    const handleCatalogoActualizado = (event: {
      catalogo: CatalogoKey;
      tipo: "creado" | "actualizado" | "eliminado";
      payload: BackendCatalogoItem;
    }) => {
      const { catalogo, tipo, payload } = event;
      if (!CATALOGO_ENDPOINTS[catalogo]) return;

      setData((prev) => {
        const list = [...(prev[catalogo] || [])];
        const id = Number(payload.id);
        const index = list.findIndex((o) => o.id === id);

        if (tipo === "eliminado") {
          if (index !== -1) list.splice(index, 1);
          return { ...prev, [catalogo]: list };
        }

        const item = mapBackendItem(payload);
        if (index !== -1) list[index] = item;
        else list.push(item);
        return { ...prev, [catalogo]: list };
      });
    };

    socket.on("catalogo:actualizado", handleCatalogoActualizado);
    return () => {
      socket.off("catalogo:actualizado", handleCatalogoActualizado);
    };
  }, []);

  // ✅✅ Memos: evitan recalcular en cada render
  const currentOptions = useMemo<OptionItem[]>(
    () =>
      data[categoria]?.filter((o) =>
        filtroEstado === "todos"
          ? true
          : filtroEstado === "activos"
            ? o.activo !== false
            : o.activo === false,
      ) || [],
    [data, categoria, filtroEstado],
  );

  const currentMeta = useMemo<CatalogoMeta | undefined>(
    () => CATALOGOS_META.find((m) => m.key === categoria) ?? CATALOGOS_META[0],
    [categoria],
  );

  // ✅✅ Callbacks estables: no se recrean, no provocan re-renders en hijos
  const addOption = useCallback(
    async (name: string, parentId?: number) => {
      if (!name.trim()) return;
      try {
        const endpoint = CATALOGO_ENDPOINTS[categoria];
        await formulariosService.createCatalogoItem(endpoint, { name, parentId });
      } catch (error) {
        console.error(`Error creando en ${categoria}:`, error);
        throw error;
      }
    },
    [categoria],
  );

  const deleteOption = useCallback(
    async (id: number) => {
      const item = data[categoria]?.find((o) => o.id === id);
      if (!window.confirm(`¿Estás seguro de desactivar "${item?.name}"?`)) return;
      try {
        const endpoint = CATALOGO_ENDPOINTS[categoria];
        await formulariosService.deleteCatalogoItem(endpoint, id.toString());
      } catch (error) {
        console.error(`Error eliminando en ${categoria}:`, error);
        throw error;
      }
    },
    [categoria, data],
  );

  const updateOption = useCallback(
    async (id: number, newName: string, parentId?: number) => {
      if (!newName.trim()) return;
      try {
        const endpoint = CATALOGO_ENDPOINTS[categoria];
        await formulariosService.updateCatalogoItem(endpoint, id.toString(), {
          name: newName,
          parentId,
        });
        setEditingId(null);
      } catch (error) {
        console.error(`Error actualizando en ${categoria}:`, error);
        throw error;
      }
    },
    [categoria],
  );

  const reactivarOption = useCallback(
    async (id: number) => {
      try {
        const endpoint = CATALOGO_ENDPOINTS[categoria];
        await formulariosService.reactivarCatalogoItem(endpoint, id.toString());
      } catch (error) {
        console.error(`Error reactivando en ${categoria}:`, error);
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
    catalogosMeta: CATALOGOS_META,
    currentMeta,
    currentOptions,
    editingId,
    setEditingId,
    addOption,
    deleteOption,
    updateOption,
    reactivarOption,
    reorderOptions,
    filtroEstado,
    setFiltroEstado,
    data,
    isLoading,
  };
}