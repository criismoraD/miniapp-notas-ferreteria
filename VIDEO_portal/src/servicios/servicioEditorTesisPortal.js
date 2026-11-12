/**
 * Servicio del Editor de Tesis para el PORTAL DEL ASESOR.
 *
 * Mismo backend que el backoffice (`/api/editor-tesis`), pero con el cliente
 * HTTP del portal: el token vive en `cea_portal_token` y lo adjunta el
 * interceptor de `servicioAutenticacionPortal`. No se reutiliza el cliente del
 * backoffice porque alli el token se guarda en otra clave y en otro origen.
 *
 * Las reglas de negocio (quien edita, que version ve el cliente, cuando se
 * bloquea una descarga) viven en el backend. Este archivo no las reimplementa.
 */

import clientePortal from "./servicioAutenticacionPortal";

/** Traduce el contrato uniforme de errores del backend a un texto legible. */
export function extraerMensajeDeError(error) {
  const detalle = error.response?.data?.detail;
  if (typeof detalle === "string" && detalle.trim()) return detalle;
  if (detalle && typeof detalle === "object" && detalle.mensaje_error) {
    return detalle.mensaje_error;
  }
  if (Array.isArray(detalle) && detalle[0]?.msg) return detalle[0].msg;
  if (error.response?.status === 403) {
    return "No tienes permisos para realizar esta accion en el editor de tesis.";
  }
  if (error.response?.status === 404) {
    return "El documento o la version ya no existe.";
  }
  return "No se pudo completar la operacion. Intentalo nuevamente.";
}

// ---------------------------------------------------------------------------
// Plantillas y documento
// ---------------------------------------------------------------------------
export async function listarPlantillas() {
  const { data } = await clientePortal.get("/api/editor-tesis/plantillas");
  return data;
}

export async function obtenerDocumento(proyectoId, codigoPlantilla = null) {
  const { data } = await clientePortal.get(
    `/api/editor-tesis/proyectos/${proyectoId}/documento`,
    { params: codigoPlantilla ? { plantilla: codigoPlantilla } : undefined },
  );
  return data; // { documento, creado }
}

export async function guardarBorrador(
  documentoId,
  { contenido, conteoPalabras, configuracionPagina },
) {
  const { data } = await clientePortal.put(
    `/api/editor-tesis/documentos/${documentoId}/borrador`,
    {
      contenido,
      conteo_palabras: conteoPalabras,
      configuracion_pagina: configuracionPagina ?? null,
    },
  );
  return data;
}

// ---------------------------------------------------------------------------
// Imágenes del documento
// ---------------------------------------------------------------------------
/**
 * Sube una imagen y devuelve su referencia estable (`almacenamiento:<clave>`).
 *
 * El editor guarda esa referencia, no el base64: así el autoguardado manda
 * unos pocos KB y las imágenes ya no se pierden al recargar. El backend además
 * usa esos bytes para incrustarlas en el .docx exportado.
 */
export async function subirImagenEditor(documentoId, archivo) {
  const formulario = new FormData();
  formulario.append("archivo", archivo);
  // Sin Content-Type manual: axios pone el boundary del multipart.
  const { data } = await clientePortal.post(
    `/api/editor-tesis/documentos/${documentoId}/imagenes`,
    formulario,
  );
  return data; // { clave, src, tipo_mime, tamano_bytes, nombre, url }
}

// ---------------------------------------------------------------------------
// Versiones
// ---------------------------------------------------------------------------
export async function crearVersion(documentoId, payload) {
  const { data } = await clientePortal.post(
    `/api/editor-tesis/documentos/${documentoId}/versiones`,
    payload,
  );
  return data;
}

export async function listarVersiones(documentoId) {
  const { data } = await clientePortal.get(
    `/api/editor-tesis/documentos/${documentoId}/versiones`,
  );
  return data;
}

export async function obtenerVersion(documentoId, versionId) {
  const { data } = await clientePortal.get(
    `/api/editor-tesis/documentos/${documentoId}/versiones/${versionId}`,
  );
  return data;
}

// ---------------------------------------------------------------------------
// Referencias APA 7
// ---------------------------------------------------------------------------
export async function listarReferencias(documentoId) {
  const { data } = await clientePortal.get(
    `/api/editor-tesis/documentos/${documentoId}/referencias`,
  );
  return data;
}

export async function crearReferencia(documentoId, referencia) {
  const { data } = await clientePortal.post(
    `/api/editor-tesis/documentos/${documentoId}/referencias`,
    referencia,
  );
  return data;
}

export async function actualizarReferencia(documentoId, referenciaId, referencia) {
  const { data } = await clientePortal.patch(
    `/api/editor-tesis/documentos/${documentoId}/referencias/${referenciaId}`,
    referencia,
  );
  return data;
}

export async function eliminarReferencia(documentoId, referenciaId) {
  await clientePortal.delete(
    `/api/editor-tesis/documentos/${documentoId}/referencias/${referenciaId}`,
  );
}

export async function previsualizarCita(
  documentoId,
  { claveCita, pagina = null, narrativa = false },
) {
  const { data } = await clientePortal.post(
    `/api/editor-tesis/documentos/${documentoId}/citas/preview`,
    {
      clave_cita: claveCita,
      pagina,
      narrativa,
    },
  );
  return data;
}

// ---------------------------------------------------------------------------
// Comentarios
// ---------------------------------------------------------------------------
export async function listarComentarios(documentoId, versionId = null) {
  const { data } = await clientePortal.get(
    `/api/editor-tesis/documentos/${documentoId}/comentarios`,
    { params: versionId ? { version_id: versionId } : undefined },
  );
  return data;
}

export async function crearComentario(documentoId, comentario) {
  const { data } = await clientePortal.post(
    `/api/editor-tesis/documentos/${documentoId}/comentarios`,
    comentario,
  );
  return data;
}

export async function cambiarEstadoComentario(comentarioId, estado) {
  const { data } = await clientePortal.patch(
    `/api/editor-tesis/comentarios/${comentarioId}/estado`,
    { estado },
  );
  return data;
}

// ---------------------------------------------------------------------------
// Importacion de Word (.docx)
// ---------------------------------------------------------------------------
/**
 * Sube un .docx y lo convierte al documento editable.
 *
 * `modoImportacion` decide que hace el backend con el resultado:
 * ANEXAR_AL_FINAL, INSERTAR_EN_POSICION (no guarda: el frontend inserta en el
 * cursor) o REEMPLAZAR_BORRADOR (antes guarda un respaldo privado).
 */
export async function importarDocumentoWord(documentoId, archivo, modoImportacion) {
  const formulario = new FormData();
  formulario.append("archivo", archivo);
  formulario.append("modo_importacion", modoImportacion);
  // Sin Content-Type manual: axios pone el boundary del multipart.
  const { data } = await clientePortal.post(
    `/api/editor-tesis/documentos/${documentoId}/importar/docx`,
    formulario,
  );
  return data;
}

// ---------------------------------------------------------------------------
// Exportacion
// ---------------------------------------------------------------------------
/** Descarga el .docx o .pdf del borrador actual y dispara el guardado local. */
export async function descargarDocumento(documentoId, formato, nombreSugerido = "tesis") {
  const { data } = await clientePortal.get(
    `/api/editor-tesis/documentos/${documentoId}/exportar/${formato}`,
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
}

// ---------------------------------------------------------------------------
// Cronograma academico (hitos del proyecto)
// ---------------------------------------------------------------------------/** Hitos planificados y entregados, ordenados por fecha comprometida. */
export async function obtenerCronograma(proyectoId) {
  const { data } = await clientePortal.get(
    `/api/editor-tesis/proyectos/${proyectoId}/cronograma`,
  );
  return data; // { proyecto_id, hitos, total, entregados }
}

/** Agrega un hito con nombre y fecha comprometida (formato YYYY-MM-DD). */
export async function crearHitoCronograma(proyectoId, { nombre, fechaLimite }) {
  const { data } = await clientePortal.post(
    `/api/editor-tesis/proyectos/${proyectoId}/cronograma`,
    { nombre, fecha_limite: fechaLimite },
  );
  return data;
}

/**
 * Genera un hito por cada cuota del contrato, con la fecha de vencimiento.
 * Es idempotente: lo que el asesor ya escribio no se duplica.
 */
export async function generarCronogramaDesdeCuotas(proyectoId) {
  const { data } = await clientePortal.post(
    `/api/editor-tesis/proyectos/${proyectoId}/cronograma/desde-cuotas`,
  );
  return data;
}

/** Elimina un hito que aun no tiene entrega ni versiones. */
export async function eliminarHitoCronograma(proyectoId, hitoId) {
  await clientePortal.delete(
    `/api/editor-tesis/proyectos/${proyectoId}/cronograma/${hitoId}`,
  );
}

/**
 * Retira un avance publicado que se envió por error.
 *
 * No borra el historial: el backend marca la versión como anulada, la oculta
 * del portal del cliente y la saca de la lista. Si esa versión había cerrado
 * un hito del cronograma, el hito vuelve a quedar pendiente.
 */
export async function anularVersion(documentoId, versionId, motivo = "") {
  const { data } = await clientePortal.delete(
    `/api/editor-tesis/documentos/${documentoId}/versiones/${versionId}`,
    { params: motivo ? { motivo } : undefined },
  );
  return data;
}
