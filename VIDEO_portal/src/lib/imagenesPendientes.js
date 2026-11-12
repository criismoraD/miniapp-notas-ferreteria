/**
 * Subida diferida de las imágenes del editor de tesis.
 *
 * Regla de negocio: mientras el asesor escribe, las imágenes viven en SU
 * laptop (memoria del navegador y borrador local en IndexedDB). No se sube
 * nada al insertarlas. La subida ocurre recién cuando el documento se guarda
 * (autoguardado o guardado manual), y en ese momento el JSON que viaja al
 * servidor ya lleva solo referencias `almacenamiento:<clave>`.
 *
 * Por qué así y no guardando el base64 en la base:
 * - Un documento con cuatro fotos pesa 20-30 MB. Ese era el PUT que el proxy
 *   cortaba y por eso las imágenes "desaparecían" al recargar.
 * - Con la subida diferida, el guardado del texto sigue siendo de unos pocos
 *   KB y las imágenes se envían una sola vez cada una.
 *
 * La caché por firma evita reenviar la misma imagen en cada autoguardado:
 * tras la primera subida, las siguientes guardadas solo reemplazan el `src`.
 */

import { normalizarSrcDeImagen } from "@/lib/urlImagenTesis";

export const ESQUEMA_ALMACENAMIENTO = "almacenamiento:";

/** firma -> clave de storage. Vive lo que dura la pestaña. */
const clavesPorFirma = new Map();

/**
 * Firma barata de un data URI.
 *
 * No se usa el string completo como clave porque retendría varios MB por
 * imagen en memoria. Longitud + cola del base64 identifica una imagen con
 * suficiente precisión y no cuesta nada calcularlo.
 */
function firmaDeDataUri(src) {
  return `${src.length}:${src.slice(-64)}`;
}

function esNodoImagen(nodo) {
  return String(nodo?.type ?? nodo?.tipo ?? "") === "image";
}

/**
 * Cuántas imágenes del documento todavía no están en el servidor.
 *
 * Una imagen con base64 que ya se subió (su firma está en la caché) NO cuenta
 * como pendiente: el editor sigue mostrando el base64 en memoria, pero el
 * servidor ya la tiene y no se reenviará. Si contara, la barra de estado
 * mentiría con un "1 sin enviar" eterno.
 */
export function contarImagenesPendientes(contenido) {
  let pendientes = 0;

  const recorrer = (nodo) => {
    if (Array.isArray(nodo)) {
      nodo.forEach(recorrer);
      return;
    }
    if (!nodo || typeof nodo !== "object") return;
    if (esNodoImagen(nodo)) {
      const src = (nodo.attrs || {}).src;
      if (
        typeof src === "string" &&
        src.startsWith("data:") &&
        !clavesPorFirma.has(firmaDeDataUri(src))
      ) {
        pendientes += 1;
      }
    }
    Object.values(nodo).forEach((valor) => {
      if (valor && typeof valor === "object") recorrer(valor);
    });
  };

  recorrer(contenido);
  return pendientes;
}

async function dataUriAArchivo(src) {
  const respuesta = await fetch(src);
  const blob = await respuesta.blob();
  const extension = (blob.type.split("/")[1] || "png").replace("jpeg", "jpg");
  return new File([blob], `figura.${extension}`, { type: blob.type || "image/png" });
}

/**
 * Recorre el documento, sube las imágenes que aún son base64 y devuelve una
 * copia del árbol con `src = "almacenamiento:<clave>"`.
 *
 * `subir` es la función que hace el POST (se inyecta para no acoplar esta
 * utilidad al servicio HTTP ni al identificador del documento).
 *
 * Si una imagen falla, se conserva su base64 y se cuenta en `fallidas`: el
 * backend la compactará igual al guardar, así que el trabajo no se pierde.
 */
export async function subirImagenesPendientes(contenido, subir) {
  const contexto = { subidas: 0, fallidas: 0, reutilizadas: 0 };

  const obtenerClave = async (src) => {
    const firma = firmaDeDataUri(src);
    const enCache = clavesPorFirma.get(firma);
    if (enCache) {
      contexto.reutilizadas += 1;
      return enCache;
    }
    const archivo = await dataUriAArchivo(src);
    const guardado = await subir(archivo);
    clavesPorFirma.set(firma, guardado.clave);
    contexto.subidas += 1;
    return guardado.clave;
  };

  const transformar = async (nodo) => {
    if (Array.isArray(nodo)) {
      const hijos = [];
      for (const hijo of nodo) hijos.push(await transformar(hijo));
      return hijos;
    }
    if (!nodo || typeof nodo !== "object") return nodo;

    const resultado = {};
    for (const [clave, valor] of Object.entries(nodo)) {
      resultado[clave] = valor && typeof valor === "object"
        ? await transformar(valor)
        : valor;
    }

    if (!esNodoImagen(nodo)) return resultado;

    const attrs = { ...(resultado.attrs || {}) };
    const src = attrs.src;
    if (typeof src !== "string") return resultado;

    // Una figura pegada dentro del documento trae la URL ya resuelta con el
    // JWT: se devuelve a su clave antes de guardar para no escribir el token.
    if (!src.startsWith("data:")) {
      const normalizado = normalizarSrcDeImagen(src);
      if (normalizado !== src) attrs.src = normalizado;
      resultado.attrs = attrs;
      return resultado;
    }

    try {
      const clave = await obtenerClave(src);
      attrs.src = `${ESQUEMA_ALMACENAMIENTO}${clave}`;
      attrs.clave = clave;
      resultado.attrs = attrs;
    } catch {
      contexto.fallidas += 1;
    }
    return resultado;
  };

  const arbol = await transformar(contenido);
  return { contenido: arbol, ...contexto };
}

/** Limpia la caché (al cerrar sesión o cambiar de proyecto). */
export function olvidarImagenesSubidas() {
  clavesPorFirma.clear();
}
