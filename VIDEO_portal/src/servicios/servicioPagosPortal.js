/**
 * Servicio de "Mis Pagos" del Portal del Cliente (RF-09).
 *
 * Habla SOLO con /api/portal/pagos, que resuelve el expediente del usuario
 * autenticado en el backend (nunca le llega un expediente_id desde el
 * navegador). Igual que el resto de servicios del portal: sin identificadores
 * ajenos, solo lo del token.
 */

import clientePortal from "./servicioAutenticacionPortal";

function extraerMensajeDeError(error) {
  const detalle = error.response?.data?.detail;
  if (typeof detalle === "string" && detalle.trim()) return detalle;
  if (Array.isArray(detalle) && detalle[0]?.msg) return detalle[0].msg;
  if (error.response?.status === 404) {
    return "Todavía no tienes un cronograma de pagos registrado. Contáctanos para activarlo.";
  }
  if (error.code === "ERR_NETWORK") {
    return "No se pudo conectar con el servidor. Intenta nuevamente.";
  }
  return "Ocurrió un error inesperado. Intenta nuevamente.";
}

/** Cronograma de cuotas de los expedientes del cliente, con resumen de mora. */
export async function obtenerMisPagos() {
  try {
    const { data } = await clientePortal.get("/api/portal/pagos");
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Estado de Cuenta Oficial en PDF de un contrato propio.
 *
 * Devuelve un object URL del blob para ponerlo en <a download>; quien llama
 * revoca la URL cuando termina. El backend valida que el contrato pertenezca
 * al expediente del usuario autenticado: pedir uno ajeno responde 404.
 */
export async function descargarEstadoDeCuenta(contratoId) {
  try {
    const respuesta = await clientePortal.get(
      `/api/portal/pagos/estado-cuenta-pdf?contrato_id=${contratoId}`,
      { responseType: "blob" }
    );
    return URL.createObjectURL(respuesta.data);
  } catch (error) {
    if (error.response?.data instanceof Blob) {
      // El error viene en PDF/JSON binario: pedimos el detalle como texto.
      try {
        const cuerpo = JSON.parse(await error.response.data.text());
        throw new Error(cuerpo.detail || "No se pudo generar el estado de cuenta.");
      } catch (errorDeParseo) {
        if (errorDeParseo instanceof SyntaxError) {
          throw new Error("No se pudo generar el estado de cuenta en PDF.");
        }
        throw errorDeParseo;
      }
    }
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Adjunta el voucher de pago del cliente a una cuota pendiente (imagen).
 *
 * Va como multipart/form-data: el archivo viaja en binario. La cuota NO
 * cambia de estado; cobranzas revisa el voucher y registra el cobro.
 */
export async function subirVoucherDePago(cuotaId, archivo) {
  const cuerpo = new FormData();
  cuerpo.append("archivo", archivo);
  try {
    const { data } = await clientePortal.post(
      `/api/portal/pagos/${cuotaId}/voucher`,
      cuerpo
    );
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Convierte "2026-01-19" en "19/01/2026" para la interfaz. */
export function formatearFecha(fecha) {
  if (!fecha) return "—";
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) return fecha;
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(valor);
}

/** Moneda peruana sin el simbolo S/ duplicado. */
export function formatearSoles(valor) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
  }).format(Number(valor || 0));
}
