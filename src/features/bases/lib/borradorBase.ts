import type { BaseCargada, RegistroBase } from "../types/bases.types";

const NOMBRE_BD = "majo-bases";
const ALMACEN = "borradores";
const VERSION = 1;
const CADUCIDAD_MS = 7 * 24 * 60 * 60 * 1000;

type RegistroGuardado = Omit<RegistroBase, "fecha"> & { fecha: string | null };

type Borrador = {
  version: number;
  guardadoEn: number;
  archivos: string[];
  registros: RegistroGuardado[];
};

const clave = (idUsuario: string) => `base:${idUsuario}`;

function abrir(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB no disponible"));
      return;
    }
    const peticion = indexedDB.open(NOMBRE_BD, VERSION);
    peticion.onupgradeneeded = () => {
      if (!peticion.result.objectStoreNames.contains(ALMACEN)) peticion.result.createObjectStore(ALMACEN);
    };
    peticion.onsuccess = () => resolve(peticion.result);
    peticion.onerror = () => reject(peticion.error);
  });
}

async function operar<T>(modo: IDBTransactionMode, accion: (almacen: IDBObjectStore) => IDBRequest): Promise<T> {
  const bd = await abrir();
  try {
    return await new Promise<T>((resolve, reject) => {
      const peticion = accion(bd.transaction(ALMACEN, modo).objectStore(ALMACEN));
      peticion.onsuccess = () => resolve(peticion.result as T);
      peticion.onerror = () => reject(peticion.error);
    });
  } finally {
    bd.close();
  }
}

export async function leerBorrador(idUsuario: string): Promise<BaseCargada | null> {
  try {
    const borrador = await operar<Borrador | undefined>("readonly", (a) => a.get(clave(idUsuario)));
    if (!borrador || borrador.version !== VERSION || !Array.isArray(borrador.registros)) return null;
    if (Date.now() - borrador.guardadoEn > CADUCIDAD_MS) {
      await borrarBorrador(idUsuario);
      return null;
    }
    return {
      archivos: borrador.archivos,
      registros: borrador.registros.map((r) => ({ ...r, fecha: r.fecha ? new Date(r.fecha) : null })),
    };
  } catch {
    return null;
  }
}

export async function guardarBorrador(idUsuario: string, base: BaseCargada): Promise<void> {
  const borrador: Borrador = {
    version: VERSION,
    guardadoEn: Date.now(),
    archivos: base.archivos,
    registros: base.registros.map((r) => ({ ...r, fecha: r.fecha ? r.fecha.toISOString() : null })),
  };
  try {
    await operar("readwrite", (a) => a.put(borrador, clave(idUsuario)));
  } catch {
    void 0;
  }
}

export async function borrarBorrador(idUsuario: string): Promise<void> {
  try {
    await operar("readwrite", (a) => a.delete(clave(idUsuario)));
  } catch {
    void 0;
  }
}
