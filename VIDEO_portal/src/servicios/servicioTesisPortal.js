/**
 * Servicio del visor de tesis del Portal del Cliente.
 *
 * El cliente NO edita: este archivo solo lee versiones publicadas, descarga
 * (si el candado financiero lo permite) y deja comentarios.
 *
 * El backend decide los permisos en cada llamada; el frontend los aplica,
 * pero jamás los inventa.
 */

import clientePortal from "./servicioAutenticacionPortal";

function extraerMensajeDeError(error) {
  const detalle = error.response?.data?.detail;
  if (typeof detalle === "string" && detalle.trim()) return detalle;
  if (detalle && typeof detalle === "object" && detalle.mensaje_error) {
    return detalle.mensaje_error;
  }
  if (Array.isArray(detalle) && detalle[0]?.msg) return detalle[0].msg;
  if (error.response?.status === 403) {
    return "No tienes permiso para descargar el documento en este momento.";
  }
  if (error.response?.status === 404) {
    return "Todavía no hay avances publicados de tu tesis.";
  }
  if (error.code === "ERR_NETWORK") {
    return "No se pudo conectar con el servidor. Intenta nuevamente.";
  }
  return "Ocurrió un error inesperado. Intenta nuevamente.";
}

/** Devuelve { permisos, versiones } de la tesis del cliente. */
export async function listarMisAvances(proyectoId) {
  try {
    const { data } = await clientePortal.get(`/api/portal/tesis/${proyectoId}/versiones`);
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Contenido de un avance concreto + permisos del candado. */
export async function obtenerMiAvance(proyectoId, versionId) {
  try {
    const { data } = await clientePortal.get(
      `/api/portal/tesis/${proyectoId}/versiones/${versionId}`,
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Descarga el .docx o .pdf. El backend responde 403 si hay cuotas vencidas. */
export async function descargarMiAvance(proyectoId, versionId, formato, nombreSugerido) {
  try {
    const { data } = await clientePortal.get(
      `/api/portal/tesis/${proyectoId}/versiones/${versionId}/exportar/${formato}`,
      { responseType: "blob" },
    );
    const url = URL.createObjectURL(data);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `${nombreSugerido}.${formato}`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

export async function listarComentariosDeAvance(proyectoId, versionId) {
  try {
    const { data } = await clientePortal.get(
      `/api/portal/tesis/${proyectoId}/versiones/${versionId}/comentarios`,
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

export async function comentarAvance(proyectoId, versionId, texto) {
  try {
    const { data } = await clientePortal.post(
      `/api/portal/tesis/${proyectoId}/versiones/${versionId}/comentarios`,
      { texto },
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}
