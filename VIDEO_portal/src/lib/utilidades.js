import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combina clases condicionales de Tailwind resolviendo conflictos.
 * Mismo comportamiento que frontend/src/lib/utils.js del backoffice.
 */
export function cn(...entradas) {
  return twMerge(clsx(entradas));
}

/**
 * Etiquetas legibles de los dos roles con acceso al Portal.
 * El backend solo admite estos dos (app/services/portal_auth_service.py
 * -> ROLES_PORTAL); cualquier otro rol es rechazado con 403.
 */
export const ROLES_DEL_PORTAL = {
  ROLE_CLIENT: {
    etiqueta: "Tesista",
    descripcion: "Cliente que adquirido un servicio de asesoria.",
  },
  ROLE_ADVISOR: {
    etiqueta: "Asesor",
    descripcion: "Asesor academico o profesional asesor de GROUP CEA.",
  },
};

/**
 * Devuelve la etiqueta del rol o, si fuera desconocido, el valor crudo
 * (para no mostrar "undefined" en la interfaz si el backend agrega un rol).
 */
export function obtenerEtiquetaDeRol(rol) {
  return ROLES_DEL_PORTAL[rol]?.etiqueta ?? rol ?? "Desconocido";
}
