/**
 * Resuelve las imágenes del editor de tesis.
 *
 * El documento guarda `src = "almacenamiento:<clave>"`, no un base64. El
 * binario vive en R2 y se sirve por un endpoint autenticado. Un `<img>` no
 * puede mandar la cabecera Authorization, así que el token viaja como
 * parámetro SOLO en esta ruta (el backend responde `no-store` y `no-referrer`).
 *
 * Por qué no se guarda directamente la URL con token: el JWT caduca y cambia
 * al restablecer la contraseña. Guardar la clave deja el documento estable y
 * la URL se reconstruye en cada render con el token vigente.
 */

import { CLAVE_TOKEN_PORTAL } from "@/servicios/servicioAutenticacionPortal";

export const ESQUEMA_ALMACENAMIENTO = "almacenamiento:";

const RUTA_IMAGENES = "/api/editor-tesis/imagenes/";

const URL_BASE_API = import.meta.env.DEV
  ? import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
  : "";

/** true si el src apunta a un binario gestionado por el backend. */
export function esImagenAlmacenada(src) {
  return typeof src === "string" && src.startsWith(ESQUEMA_ALMACENAMIENTO);
}

/** Devuelve la clave de storage de un src, o null si no es una imagen guardada. */
export function claveDeImagen(src) {
  if (!esImagenAlmacenada(src)) return null;
  return src.slice(ESQUEMA_ALMACENAMIENTO.length);
}

/**
 * URL lista para un `<img>`. Los `data:` URIs y las URLs externas pasan tal
 * cual: los documentos anteriores al cambio se siguen viendo igual.
 */
export function urlImagenTesis(src) {
  if (!esImagenAlmacenada(src)) return src;

  const clave = claveDeImagen(src);
  if (!clave) return src;

  const base = `${URL_BASE_API}${RUTA_IMAGENES}${clave}`;
  let token = "";
  try {
    token = localStorage.getItem(CLAVE_TOKEN_PORTAL) || "";
  } catch {
    token = "";
  }
  return token ? `${base}?token=${encodeURIComponent(token)}` : base;
}

/**
 * Inverso de `urlImagenTesis`.
 *
 * Si el asesor copia y pega una figura dentro del mismo documento, el
 * navegador guarda en el nodo la URL ya resuelta —con el JWT incluido—. Al
 * guardar hay que devolverla a su clave estable para no escribir un token
 * dentro del documento: caducaría y quedaría a la vista en el JSON.
 */
export function normalizarSrcDeImagen(src) {
  if (typeof src !== "string" || !src.includes(RUTA_IMAGENES)) return src;
  const sinParametros = src.split("?")[0];
  const indice = sinParametros.indexOf(RUTA_IMAGENES);
  if (indice < 0) return src;
  const clave = sinParametros.slice(indice + RUTA_IMAGENES.length);
  if (!clave) return src;
  return `${ESQUEMA_ALMACENAMIENTO}${clave}`;
}
