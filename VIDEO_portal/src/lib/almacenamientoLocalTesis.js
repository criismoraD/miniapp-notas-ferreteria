/**
 * Persistencia local-first del editor de tesis (IndexedDB).
 *
 * Cada cambio se guarda primero en el dispositivo del asesor. Si pierde la
 * conexión en el móvil, el texto sigue ahí. La nube (PostgreSQL) recibe el
 * borrador 3 s después de la última pulsación.
 *
 * Si el navegador no tiene IndexedDB (modo privado antiguo), se degrada a
 * localStorage para no perder el trabajo.
 */

const NOMBRE_BD = "cea-editor-tesis";
const VERSION_BD = 1;
const ALMACEN = "borradores";

function abrirBaseDeDatos() {
  return new Promise((resolver, rechazar) => {
    if (typeof indexedDB === "undefined") {
      rechazar(new Error("IndexedDB no disponible"));
      return;
    }
    const solicitud = indexedDB.open(NOMBRE_BD, VERSION_BD);

    solicitud.onupgradeneeded = () => {
      const bd = solicitud.result;
      if (!bd.objectStoreNames.contains(ALMACEN)) {
        bd.createObjectStore(ALMACEN, { keyPath: "proyecto_id" });
      }
    };
    solicitud.onsuccess = () => resolver(solicitud.result);
    solicitud.onerror = () => rechazar(solicitud.error);
  });
}

function claveLocal(proyectoId) {
  return `cea:tesis:borrador:${proyectoId}`;
}

function guardarEnLocalStorage(proyectoId, datos) {
  try {
    localStorage.setItem(claveLocal(proyectoId), JSON.stringify(datos));
    return true;
  } catch {
    return false;
  }
}

function leerDeLocalStorage(proyectoId) {
  try {
    const crudo = localStorage.getItem(claveLocal(proyectoId));
    return crudo ? JSON.parse(crudo) : null;
  } catch {
    return null;
  }
}

/** Guarda el borrador local. Devuelve true si quedó persistido. */
export async function guardarBorradorLocal(proyectoId, datos) {
  const registro = {
    proyecto_id: proyectoId,
    contenido: datos.contenido,
    titulo: datos.titulo ?? "",
    actualizado_en: new Date().toISOString(),
  };

  try {
    const bd = await abrirBaseDeDatos();
    await new Promise((resolver, rechazar) => {
      const transaccion = bd.transaction(ALMACEN, "readwrite");
      transaccion.objectStore(ALMACEN).put(registro);
      transaccion.oncomplete = () => resolver(true);
      transaccion.onerror = () => rechazar(transaccion.error);
    });
    bd.close();
    return true;
  } catch {
    return guardarEnLocalStorage(proyectoId, registro);
  }
}

/** Lee el borrador local del proyecto, o null si no existe. */
export async function leerBorradorLocal(proyectoId) {
  try {
    const bd = await abrirBaseDeDatos();
    const registro = await new Promise((resolver, rechazar) => {
      const transaccion = bd.transaction(ALMACEN, "readonly");
      const solicitud = transaccion.objectStore(ALMACEN).get(proyectoId);
      solicitud.onsuccess = () => resolver(solicitud.result ?? null);
      solicitud.onerror = () => rechazar(solicitud.error);
    });
    bd.close();
    return registro;
  } catch {
    return leerDeLocalStorage(proyectoId);
  }
}

/** Borra el borrador local (se usa al publicar una versión o cerrar sesión). */
export async function eliminarBorradorLocal(proyectoId) {
  try {
    const bd = await abrirBaseDeDatos();
    await new Promise((resolver) => {
      const transaccion = bd.transaction(ALMACEN, "readwrite");
      transaccion.objectStore(ALMACEN).delete(proyectoId);
      transaccion.oncomplete = () => resolver(true);
    });
    bd.close();
  } catch {
    /* si no hay IndexedDB, igual limpiamos localStorage */
  }
  localStorage.removeItem(claveLocal(proyectoId));
}

/** Descarga una copia de respaldo `.cea-tesis.json`. */
export function descargarRespaldoLocal(proyectoId, documento, contenido) {
  const paquete = {
    formato: "cea-tesis",
    version_formato: 1,
    proyecto_id: proyectoId,
    titulo: documento?.titulo ?? "",
    exportado_en: new Date().toISOString(),
    contenido,
  };
  const blob = new Blob([JSON.stringify(paquete, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `respaldo-tesis-${proyectoId}.cea-tesis.json`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}

/** Lee un archivo `.cea-tesis.json` y devuelve su contenido validado. */
export async function leerArchivoDeRespaldo(archivo) {
  const texto = await archivo.text();
  const paquete = JSON.parse(texto);
  if (paquete.formato !== "cea-tesis" || !paquete.contenido) {
    throw new Error("El archivo no es un respaldo válido del editor de tesis.");
  }
  return paquete;
}
