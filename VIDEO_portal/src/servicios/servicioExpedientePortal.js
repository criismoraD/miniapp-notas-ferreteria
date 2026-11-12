/**
 * Servicio de "Mi Expediente" y del chat con el asesor del Portal (RF-03.2/03.3).
 *
 * La API es la MISMA del backoffice (comparten backend), pero este servicio
 * habla únicamente con /api/portal/*, que aplica reglas distintas:
 * el backend busca el expediente por el usuario autenticado, nunca por un
 * identificador que envíe el navegador. Por eso no hay funciones que reciban
 * un `expediente_id` a propósito: sería una puerta para ver datos ajenos.
 */

import clientePortal from "./servicioAutenticacionPortal";

function extraerMensajeDeError(error) {
  const detalle = error.response?.data?.detail;
  if (typeof detalle === "string" && detalle.trim()) return detalle;
  if (Array.isArray(detalle) && detalle[0]?.msg) return detalle[0].msg;
  if (error.response?.status === 404) {
    return "Todavía no tienes un expediente académico registrado. Contáctanos para activarlo.";
  }
  if (error.code === "ERR_NETWORK") {
    return "No se pudo conectar con el servidor. Intenta nuevamente.";
  }
  return "Ocurrió un error inesperado. Intenta nuevamente.";
}

/** Ficha del expediente académico del cliente autenticado. */
export async function obtenerMiExpediente() {
  try {
    const { data } = await clientePortal.get("/api/portal/expediente");
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Chat con mi asesor (RF-03.3).
 *
 * OJO: estas funciones NO aceptan expediente_id, igual que obtenerMiExpediente.
 * El backend siempre resuelve la conversación del usuario autenticado; mandar
 * un id desde aquí abriría la puerta a leer el chat de otro cliente.
 */
export async function listarMensajes() {
  try {
    const { data } = await clientePortal.get("/api/portal/mensajes");
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Credenciales para escuchar el hilo en vivo (Supabase Realtime).
 *
 * El backend responde { habilitado, url, anon_key, token, canales }. El canal
 * lo decide el servidor a partir del expediente del usuario: el navegador no
 * puede pedir el hilo de otro cliente. Si `habilitado` es false, el chat usa
 * su sondeo de respaldo.
 */
export async function obtenerCredencialesTiempoRealChat() {
  try {
    const { data } = await clientePortal.get("/api/portal/mensajes/tiempo-real");
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

export async function enviarMensaje(contenido) {
  try {
    const { data } = await clientePortal.post("/api/portal/mensajes", { contenido });
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Corrige el texto de un mensaje propio ya enviado.
 *
 * El backend devuelve 403 si el mensaje no es del usuario del token: solo se
 * puede corregir lo propio. El adjunto del mensaje no se toca.
 */
export async function editarMensaje(mensajeId, contenido) {
  try {
    const { data } = await clientePortal.patch(`/api/portal/mensajes/${mensajeId}`, {
      contenido,
    });
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Borra un mensaje propio del hilo.
 *
 * Es un borrado lógico en el servidor: la burbuja desaparece, pero el registro se
 * conserva como respaldo del expediente.
 */
export async function eliminarMensaje(mensajeId) {
  try {
    const { data } = await clientePortal.delete(`/api/portal/mensajes/${mensajeId}`);
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

export async function contarNoLeidos() {
  try {
    const { data } = await clientePortal.get("/api/portal/mensajes/no-leidos");
    return data.no_leidos ?? 0;
  } catch {
    // El badge es cosmético: si falla, se muestra en cero y no se rompe nada.
    return 0;
  }
}

/**
 * Envía un archivo al hilo con el asesor (RF-03.3).
 *
 * Va como multipart/form-data, no como JSON: el archivo viaja en binario y el
 * texto de contexto es opcional (lo normal es subir el PDF y anotar algo al lado).
 * Tampoco acepta expediente_id: el backend lo saca del token.
 */
export async function enviarArchivo(archivo, contenido = "", alProgresar = null) {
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
    const { data } = await clientePortal.post("/api/portal/mensajes/adjunto", datos, config);
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Descarga un archivo del hilo y devuelve una URL temporal para mostrarlo.
 *
 * No se puede usar un <img src> ni un <a href> directo: el endpoint exige el
 * JWT, y el token viaja en la cabecera, no en la URL. Por eso se pide como blob
 * y se genera una URL de objeto que el navegador puede mostrar.
 *
 * IMPORTANTE: quien reciba esa URL debe revocarla con revokeObjectURL cuando ya
 * no la use, o el archivo se queda retenido en memoria durante la sesión.
 */
export async function descargarArchivo(mensajeId) {
  try {
    const respuesta = await clientePortal.get(
      `/api/portal/mensajes/${mensajeId}/archivo`,
      { responseType: "blob" },
    );
    return URL.createObjectURL(respuesta.data);
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Asistencia de redacción con IA (RF-03.3).
 *
 * Mejora el borrador del editor sin guardarlo: el texto mejorado vuelve
 * para reemplazar el contenido. Sin credenciales el backend responde en
 * mock (mejora local determinista).
 */
export async function solicitarMejoraRedaccion(texto, instruccion = "mejorar") {
  try {
    const { data } = await clientePortal.post("/api/portal/asistencia-redaccion", {
      texto,
      instruccion,
    });
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Transcribe un audio/video a texto (RF-03.3).
 *
 * Va como multipart/form-data. Devuelve texto_transcrito, extension y
 * proveedor.
 */
export async function solicitarTranscripcion(archivo) {
  const datos = new FormData();
  datos.append("archivo", archivo);

  try {
    const { data } = await clientePortal.post("/api/portal/transcribir", datos);
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}


/**
 * El cliente ya NO tiene documento editable.
 *
 * Hasta la migracion al editor APA 7, aqui vivian `obtenerDocumentoTrabajo`,
 * `guardarDocumentoTrabajo` y `guardarComoEntregable`: permitian al tesista
 * escribir en el documento y hasta publicar entregables oficiales. La regla de
 * negocio es que el cliente solo visualiza versiones publicadas, asi que esos
 * endpoints se retiraron del backend y estas funciones ya no existen.
 */

/** Resumen con IA del chat de la tesis para el cliente. */
export async function obtenerResumenIaChatCliente() {
  try {
    const { data } = await clientePortal.post("/api/portal/mensajes/resumen-ia");
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

// ---------------------------------------------------------------------------
// Baúl de archivos del proyecto (chat + editor + avances oficiales)
// ---------------------------------------------------------------------------
/**
 * Lista ÚNICA del baúl, la misma que ve el asesor.
 *
 * Antes esta pantalla mezclaba `versiones_publicadas` (URLs firmadas de 7
 * días, que caducaban y dejaban de abrir) con los adjuntos del chat. Ahora el
 * backend arma una sola lista con categoría BAUL / AVANCE_OFICIAL, etiquetas
 * y descripción, y la sirve igual a los dos portales.
 */
export async function listarArchivosDelBaul() {
  try {
    const { data } = await clientePortal.get("/api/portal/archivos");
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Descarga un archivo del baúl y devuelve una URL temporal.
 *
 * Se pide como blob porque el endpoint exige JWT en cabecera. Nunca se usa la
 * URL directa de un entregable: las firmas caducaban a los 7 días.
 */
export async function descargarArchivoDelBaul(archivoId) {
  try {
    const respuesta = await clientePortal.get(
      `/api/portal/archivos/${encodeURIComponent(archivoId)}/descargar`,
      { responseType: "blob" },
    );
    return URL.createObjectURL(respuesta.data);
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}
