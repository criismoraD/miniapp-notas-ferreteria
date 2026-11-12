/**
 * Servicio de autenticacion del PORTAL DEL CLIENTE.
 *
 * Encapsula todas las llamadas a la API compartida del backoffice bajo el
 * prefijo /portal/auth (backend/app/routers/portal/auth.py):
 *   POST /portal/auth/google  -> login con Google OAuth (id_token)
 *   POST /portal/auth/login   -> login tradicional (correo + contrasena)
 *   GET  /portal/auth/me      -> datos del usuario autenticado
 *
 * El backend NUNCA crea cuentas desde aqui: si el correo no esta registrado
 * con rol ROLE_CLIENT o ROLE_ADVISOR responde 403 (regla de negocio del
 * encargo: el equipo registra al cliente cuando este paga).
 */

import axios from "axios";

/**
 * URL base de la API. Es la MISMA que usa el backoffice, porque comparten
 * backend. En desarrollo viene de portal_front/.env (VITE_API_BASE_URL).
 *
 * En produccion la base es relativa: las Pages Functions del subdominio
 * reenvian /api y /portal a Cloud Run, evitando CORS.
 */
const URL_BASE_API = import.meta.env.DEV
  ? (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000")
  : "";

/**
 * Clave de almacenamiento del token.
 *
 * Deliberadamente DISTINTA de la del backoffice ("cea_access_token"): el
 * portal y el backoffice corren en origenes diferentes (5174 vs 5173), asi
 * que nunca colisionan, pero nombres separados evitan confusiones si alguien
 * los sirve en el mismo dominio.
 */
export const CLAVE_TOKEN_PORTAL = "cea_portal_token";

const clientePortal = axios.create({
  baseURL: URL_BASE_API,
  timeout: 10000, // 10s maximo para evitar promesas colgadas
});

// Adjunta el JWT del portal a cada request saliente (si existe).
clientePortal.interceptors.request.use((configuracion) => {
  const token = localStorage.getItem(CLAVE_TOKEN_PORTAL);
  if (token) {
    configuracion.headers.Authorization = `Bearer ${token}`;
  }
  return configuracion;
});

/**
 * Traduce una respuesta de error de FastAPI a un mensaje que el cliente final
 * pueda leer. El backend responde {"detail": "..."} en los errores controlados.
 */
function extraerMensajeDeError(error) {
  const detalle = error.response?.data?.detail;

  if (typeof detalle === "string" && detalle.trim()) return detalle;
  if (Array.isArray(detalle) && detalle[0]?.msg) return detalle[0].msg; // errores de Pydantic

  if (error.response?.status === 401) {
    return "No pudimos validar tu sesion. Vuelve a iniciar sesion.";
  }
  if (error.response?.status === 403) {
    return "Tu cuenta no tiene acceso al Portal de Clientes.";
  }
  if (error.code === "ERR_NETWORK") {
    return "No se pudo conectar con el servidor. Intenta nuevamente.";
  }
  return "Ocurrio un error inesperado. Intenta nuevamente.";
}

/** Login con correo y contrasena (tambien sirve para correos no-Gmail). */
export async function iniciarSesionConCorreo(correo, contrasena) {
  try {
    const { data } = await clientePortal.post("/portal/auth/login", {
      email: correo.trim().toLowerCase(),
      password: contrasena,
    });
    return data; // { access_token, token_type, usuario: { email, rol } }
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Login con Google. Recibe el `id_token` que entrego Google Identity
 * Services y lo envia al backend, que verifica firma, expiracion y audiencia
 * (GOOGLE_CLIENT_ID) antes de devolver el JWT propio del sistema.
 */
export async function iniciarSesionConGoogle(idToken) {
  try {
    const { data } = await clientePortal.post("/portal/auth/google", { id_token: idToken });
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Recupera la vinculacion de Google del usuario autenticado. */
export async function obtenerMiVinculacionGoogle() {
  try {
    const { data } = await clientePortal.get("/portal/auth/google/mi-vinculacion");
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Paso 1 del autovinculo: dice que correo se va a vincular, sin guardarlo. */
export async function previsualizarVinculoGoogle(idToken) {
  try {
    const { data } = await clientePortal.post("/portal/auth/google/vincular/previsualizar", {
      id_token: idToken,
    });
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Paso 2 del autovinculo: vincula exactamente el correo confirmado. */
export async function vincularMiCuentaGoogle(confirmacionToken) {
  try {
    const { data } = await clientePortal.post("/portal/auth/google/vincular", {
      confirmacion_token: confirmacionToken,
    });
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Revoca una cuenta de Google propia. */
export async function revocarMiCuentaGoogle(cuentaId) {
  try {
    const { data } = await clientePortal.delete(`/portal/auth/google/mi-vinculacion/${cuentaId}`);
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Cambia la contrasena propia del usuario (Mi Cuenta).
 *
 * La nueva queda hasheada y el cambio invalida la sesion abierta (la huella
 * del token deja de coincidir): quien llama debe mandar a la persona al login.
 */
export async function cambiarMiContrasena(passwordActual, passwordNueva, confirmacion) {
  try {
    const { data } = await clientePortal.post("/portal/auth/cambiar-password", {
      password_actual: passwordActual,
      password_nueva: passwordNueva,
      confirmacion,
    });
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/** Recupera los datos del usuario dueño del token guardado. */
export async function obtenerUsuarioActual() {
  try {
    const { data } = await clientePortal.get("/portal/auth/me");
    return data; // { email, rol }
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

/**
 * Cierre de sesion del portal.
 *
 * Es SOLO local: el backend no expone /portal/auth/logout porque los JWT son
 * sin estado (se invalida por expiracion). Borrar el token del navegador es
 * suficiente y evita tocar un endpoint del backoffice desde el portal.
 */
export function cerrarSesionLocal() {
  localStorage.removeItem(CLAVE_TOKEN_PORTAL);
}

export default clientePortal;
