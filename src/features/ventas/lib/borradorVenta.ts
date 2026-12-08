const NOMBRE_BD = "majo-ventas";
const ALMACEN = "borradores";
const VERSION = 1;
const CADUCIDAD_MS = 7 * 24 * 60 * 60 * 1000;

export type BorradorVenta<T> = {
  version: number;
  guardadoEn: number;
  firma: string;
  original: T;
  datos: T;
  comentario: string;
};

const clave = (idUsuario: string, idVenta: number | string) => `venta:${idUsuario}:${idVenta}`;

const vencido = (guardadoEn: number) => Date.now() - guardadoEn > CADUCIDAD_MS;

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
      const transaccion = bd.transaction(ALMACEN, modo);
      const peticion = accion(transaccion.objectStore(ALMACEN));
      transaccion.oncomplete = () => resolve(peticion.result as T);
      transaccion.onerror = () => reject(transaccion.error);
      transaccion.onabort = () => reject(transaccion.error);
    });
  } finally {
    bd.close();
  }
}

async function limpiarVencidos() {
  await operar("readwrite", (almacen) => {
    const peticion = almacen.openCursor();
    peticion.onsuccess = () => {
      const cursor = peticion.result;
      if (!cursor) return;
      if (vencido((cursor.value as BorradorVenta<unknown>).guardadoEn)) cursor.delete();
      cursor.continue();
    };
    return peticion;
  });
}

export async function leerBorradorVenta<T>(idUsuario: string, idVenta: number | string): Promise<BorradorVenta<T> | null> {
  try {
    await limpiarVencidos();
    const borrador = await operar<BorradorVenta<T> | undefined>("readonly", (a) => a.get(clave(idUsuario, idVenta)));
    if (!borrador || borrador.version !== VERSION || vencido(borrador.guardadoEn)) return null;
    return borrador;
  } catch {
    return null;
  }
}

export async function guardarBorradorVenta<T>(
  idUsuario: string,
  idVenta: number | string,
  contenido: Pick<BorradorVenta<T>, "firma" | "original" | "datos" | "comentario">,
): Promise<void> {
  const borrador: BorradorVenta<T> = { ...contenido, version: VERSION, guardadoEn: Date.now() };
  try {
    await operar("readwrite", (a) => a.put(borrador, clave(idUsuario, idVenta)));
  } catch {
    void 0;
  }
}

export async function borrarBorradorVenta(idUsuario: string, idVenta: number | string): Promise<void> {
  try {
    await operar("readwrite", (a) => a.delete(clave(idUsuario, idVenta)));
  } catch {
    void 0;
  }
}
