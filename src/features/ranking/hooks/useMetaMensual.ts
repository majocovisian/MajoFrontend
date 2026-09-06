"use client";
import { useCallback, useEffect, useState } from "react";
import { metaService } from "../services/metaService";

export function useMetaMensual(mes: number, anio: number) {
  const [meta, setMeta] = useState<number>(100);
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setMeta(await metaService.getMeta(mes, anio));
    } catch {
      setMeta(100);
    } finally {
      setLoading(false);
    }
  }, [mes, anio]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { meta, setMeta, loading, reload };
}