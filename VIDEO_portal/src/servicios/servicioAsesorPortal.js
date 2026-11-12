/**
 * Servicio de la cartera del ASESOR en el Portal (solo ROLE_ADVISOR).
 *
 * A diferencia del servicio del cliente (un solo expediente resuelto por el
 * token), el asesor tiene N proyectos: aquí SÍ se recibe el identificador
 * del proyecto, y el backend verifica en cada llamada que ese proyecto esté
 * asignado a SU ficha (RNF-01). Un asesor jamás ve proyectos ajenos.
 */

import clientePortal from "./servicioAutenticacionPortal";

function extraerMensajeDeError(error) {
  const detalle = error.response?.data?.detail;
  if (typeof detalle === "string" && detalle.trim()) return detalle;
  if (Array.isArray(detalle) && detalle[0]?.msg) return detalle[0].msg;
  if (error.response?.status === 404) {
    return "Ese proyecto no existe o no está asignado a tu cartera.";
  }
  if (error.response?.status === 403) {
    return "Tu cuenta no tiene acceso a la cartera de asesor.";
  }
  if (error.code === "ERR_NETWORK") {
    return "No se pudo conectar con el servidor. Intenta nuevamente.";
  }
  return "Ocurrió un error inesperado. Intenta nuevamente.";
}

/** Lista de trabajo: proyectos asignados con progreso, semáforo y no leídos. */
export async function listarMisProyectos() {
  try {
    const { data } = await clientePortal.get("/api/portal/asesor/proyectos");
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Ficha completa de un proyecto de mi cartera. */
export async function obtenerProyectoDeMiCartera(proyectoId) {
  try {
    const { data } = await clientePortal.get(`/api/portal/asesor/proyectos/${proyectoId}`);
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Suma de mensajes sin leer en toda la cartera (badge del menú). */
export async function contarNoLeidosDeMiCartera() {
  try {
    const { data } = await clientePortal.get("/api/portal/asesor/no-leidos");
    return data.no_leidos ?? 0;
  } catch {
    return 0;
  }
}

/**
 * Bandeja de conversaciones: todos mis clientes con su último mensaje.
 * Es lo que pinta la lista del módulo de Mensajes.
 */
export async function listarConversacionesDeMiCartera() {
  try {
    const { data } = await clientePortal.get("/api/portal/asesor/conversaciones");
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Hilo del chat con el cliente de un proyecto de mi cartera. */
export async function listarMensajesDeProyecto(proyectoId) {
  try {
    const { data } = await clientePortal.get(
      `/api/portal/asesor/proyectos/${proyectoId}/mensajes`,
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Credenciales para escuchar en vivo el hilo de un proyecto de mi cartera.
 *
 * El backend comprueba primero que el proyecto sea del asesor y solo entonces
 * emite el token con el canal de SU expediente.
 */
export async function obtenerCredencialesTiempoRealDeProyecto(proyectoId) {
  try {
    const { data } = await clientePortal.get(
      `/api/portal/asesor/proyectos/${proyectoId}/mensajes/tiempo-real`,
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Responder en el hilo de un proyecto de mi cartera. */
export async function enviarMensajeAProyecto(proyectoId, contenido) {
  try {
    const { data } = await clientePortal.post(
      `/api/portal/asesor/proyectos/${proyectoId}/mensajes`,
      { contenido },
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Enviar un archivo al hilo de un proyecto de mi cartera (multipart). */
export async function enviarArchivoAProyecto(proyectoId, archivo, contenido = "", alProgresar = null) {
  const datos = new FormData();
  datos.append("archivo", archivo);
  datos.append("contenido", contenido ?? "");

  const config = {};
  if (typeof alProgresar === "function") {
    config.onUploadProgress = (evento) => {
      if (evento.total) {
        const porcentaje = Math.round((evento.loaded * 100) / evento.total);
        alProgresar(porcentaje);
      }
    };
  }

  try {
    const { data } = await clientePortal.post(
      `/api/portal/asesor/proyectos/${proyectoId}/mensajes/adjunto`,
      datos,
      config,
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Descarga un archivo del hilo como URL temporal (exige JWT en cabecera). */
export async function descargarArchivoDeProyecto(proyectoId, mensajeId) {
  try {
    const respuesta = await clientePortal.get(
      `/api/portal/asesor/proyectos/${proyectoId}/mensajes/${mensajeId}/archivo`,
      { responseType: "blob" },
    );
    return URL.createObjectURL(respuesta.data);
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Corrige un mensaje que escribio el asesor al cliente.
 *
 * El backend comprueba que el mensaje sea del proyecto indicado y que sea suyo:
 * lo que escribio el cliente no se puede editar desde aqui (403).
 */
export async function editarMensajeDeProyecto(proyectoId, mensajeId, contenido) {
  try {
    const { data } = await clientePortal.patch(
      `/api/portal/asesor/proyectos/${proyectoId}/mensajes/${mensajeId}`,
      { contenido },
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Borra un mensaje propio del hilo (borrado lógico en el servidor). */
export async function eliminarMensajeDeProyecto(proyectoId, mensajeId) {
  try {
    const { data } = await clientePortal.delete(
      `/api/portal/asesor/proyectos/${proyectoId}/mensajes/${mensajeId}`,
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}


/**
 * Registra un entregable formal a partir de contenido HTML.
 *
 * Se conserva porque es la unica via para crear la fila de `entregables` que
 * luego enlaza una version de tipo ENTREGABLE_FINAL desde el editor de tesis.
 */
export async function guardarComoEntregableAsesor(proyectoId, { capitulo_o_hito, contenido_html }) {
  try {
    const { data } = await clientePortal.post(`/api/portal/asesor/proyectos/${proyectoId}/guardar-entregable`, {
      capitulo_o_hito,
      contenido_html,
    });
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Resumen con IA del chat de la tesis para el asesor. */
export async function obtenerResumenIaChatAsesor(proyectoId) {
  try {
    const { data } = await clientePortal.post(`/api/portal/asesor/proyectos/${proyectoId}/mensajes/resumen-ia`);
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

// ---------------------------------------------------------------------------
// Baúl de archivos del proyecto (misma lista que ve el cliente)
// ---------------------------------------------------------------------------
/**
 * Lista el baúl del proyecto con la MISMA llamada de servicio que el cliente.
 *
 * Esto es lo que garantiza la simetría: si un archivo aparece aquí, aparece
 * en el portal del cliente, porque el backend usa un único `solo_visibles`.
 */
export async function listarArchivosDeProyecto(proyectoId) {
  try {
    const { data } = await clientePortal.get(
      `/api/portal/asesor/proyectos/${proyectoId}/archivos`,
    );
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Descarga un archivo del baúl como URL temporal (exige JWT en cabecera). */
export async function descargarArchivoDelProyecto(proyectoId, archivoId) {
  try {
    const respuesta = await clientePortal.get(
      `/api/portal/asesor/proyectos/${proyectoId}/archivos/${encodeURIComponent(archivoId)}/descargar`,
      { responseType: "blob" },
    );
    return URL.createObjectURL(respuesta.data);
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Publica un archivo del baúl (chat o editor) como avance oficial.
 *
 * El original sigue en el baúl: el backend copia los bytes a una clave
 * inmutable bajo `entregables/` y registra la versión siguiente del hito.
 * Sirve para cualquier tipo de archivo, no solo Word.
 */
export async function promoverArchivoAOficial(proyectoId, archivoId, capituloOHito) {
  try {
    const { data } = await clientePortal.post(
      `/api/portal/asesor/proyectos/${proyectoId}/archivos/${encodeURIComponent(archivoId)}/promover-a-oficial`,
      { capitulo_o_hito: capituloOHito },
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Pide etiquetas y descripciones con IA para los archivos pendientes.
 *
 * El backend procesa solo lo que no está en caché y hace una única llamada
 * por lote de 10: el coste no crece con el número de archivos ya etiquetados.
 */
export async function etiquetarArchivosDelProyecto(proyectoId, limite = 20) {
  try {
    const { data } = await clientePortal.post(
      `/api/portal/asesor/proyectos/${proyectoId}/archivos/etiquetar`,
      null,
      { params: { limite } },
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}
