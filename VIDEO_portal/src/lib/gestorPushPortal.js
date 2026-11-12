/**
 * Gestor de Notificaciones Web Push del PORTAL DEL CLIENTE y del ASESOR.
 *
 * Permite que el tesista y su asesor reciban avisos en la barra de estado del
 * celular aunque la aplicación esté cerrada (Web Push / VAPID), igual que el
 * CRM móvil pero con el estilo y las rutas del portal.
 *
 * Flujo:
 *   1. El navegador se suscribe con la clave pública VAPID del backend.
 *   2. El backend guarda el endpoint en crm_push_suscripciones.
 *   3. Cuando llega un mensaje, avance o pago en /api o en la base, el backend
 *      despacha el push; Chrome lo entrega al /sw.js aun con la app cerrada.
 */

import clientePortal from "@/servicios/servicioAutenticacionPortal";

const RUTA_SW = "/sw.js";

/**
 * Convierte una clave pública Base64 URL-safe al formato Uint8Array exigido
 * por PushManager.subscribe().
 */
function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/** Verifica si el navegador soporta Service Worker y Web Push. */
export function esPushSoportado() {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

/** Consulta el estado del permiso del navegador ('granted' | 'denied' | 'default' | 'unsupported'). */
export function obtenerEstadoPermiso() {
  if (!esPushSoportado()) return "unsupported";
  return Notification.permission;
}

/** Garantiza que el Service Worker esté registrado y listo antes de suscribir. */
async function asegurarServiceWorkerActivo() {
  if (!("serviceWorker" in navigator)) return null;
  try {
    await navigator.serviceWorker.register(RUTA_SW);
  } catch (err) {
    console.warn("[SW Portal] No se pudo registrar:", err);
  }
  return navigator.serviceWorker.ready;
}

/** Solicita el permiso y registra la suscripción Web Push en el servidor. */
export async function solicitarPermisoYSuscribir() {
  if (!esPushSoportado()) {
    throw new Error("Este navegador no soporta notificaciones. Instálala desde el APK o usa Chrome reciente.");
  }

  const permiso = await Notification.requestPermission();
  if (permiso !== "granted") {
    return { ok: false, motivo: "Permiso denegado por el usuario" };
  }

  const { data: config } = await clientePortal.get("/api/portal/notificaciones/clave-publica");
  if (!config.habilitado || !config.clave_publica) {
    throw new Error("El servicio de notificaciones no está habilitado en el servidor.");
  }

  const claveConvertida = urlBase64ToUint8Array(config.clave_publica);
  const registro = await asegurarServiceWorkerActivo();
  if (!registro) throw new Error("No se pudo inicializar el Service Worker en este dispositivo.");

  let suscripcion = await registro.pushManager.getSubscription();
  if (!suscripcion) {
    suscripcion = await registro.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: claveConvertida,
    });
  }

  const suscripcionJson = suscripcion.toJSON();
  await clientePortal.post("/api/portal/notificaciones/suscripcion", {
    endpoint: suscripcion.endpoint,
    keys: {
      p256dh: suscripcionJson.keys?.p256dh,
      auth: suscripcionJson.keys?.auth,
    },
    user_agent: navigator.userAgent?.substring(0, 200),
  });

  return { ok: true, suscripcion };
}

/**
 * Autocuración silenciosa: si el permiso ya fue concedido, sincroniza la
 * suscripción con el servidor sin pedir nada más. Se llama al iniciar sesión.
 */
export async function sincronizarPushSilencioso() {
  try {
    if (!esPushSoportado() || Notification.permission !== "granted") return;

    const { data: config } = await clientePortal.get("/api/portal/notificaciones/clave-publica");
    if (!config.habilitado || !config.clave_publica) return;

    const registro = await asegurarServiceWorkerActivo();
    if (!registro) return;

    let suscripcion = await registro.pushManager.getSubscription();
    if (!suscripcion) {
      const claveConvertida = urlBase64ToUint8Array(config.clave_publica);
      suscripcion = await registro.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: claveConvertida,
      });
    }

    const suscripcionJson = suscripcion.toJSON();
    if (suscripcionJson.keys?.p256dh && suscripcionJson.keys?.auth) {
      await clientePortal.post("/api/portal/notificaciones/suscripcion", {
        endpoint: suscripcion.endpoint,
        keys: {
          p256dh: suscripcionJson.keys.p256dh,
          auth: suscripcionJson.keys.auth,
        },
        user_agent: navigator.userAgent?.substring(0, 200),
      });
    }
  } catch (err) {
    console.debug("[Push Portal] Sincronización silenciosa completada sin interrupciones:", err);
  }
}

/** Verifica si este dispositivo tiene una suscripción activa en este navegador. */
export async function estaSuscritoPush() {
  try {
    if (!esPushSoportado()) return false;
    if (Notification.permission !== "granted") return false;
    const registro = await asegurarServiceWorkerActivo();
    if (!registro) return false;
    const suscripcion = await registro.pushManager.getSubscription();
    return Boolean(suscripcion);
  } catch {
    return false;
  }
}

/** Desactiva las notificaciones en este dispositivo (cliente y servidor). */
export async function desuscribirPush() {
  try {
    if (!esPushSoportado()) return false;
    const registro = await asegurarServiceWorkerActivo();
    if (!registro) return false;
    const suscripcion = await registro.pushManager.getSubscription();
    if (suscripcion) {
      await clientePortal
        .post("/api/portal/notificaciones/desuscripcion", { endpoint: suscripcion.endpoint })
        .catch((e) => console.warn("[Push Portal] No se pudo desuscribir en el servidor:", e));
      await suscripcion.unsubscribe();
    }
    return true;
  } catch (err) {
    console.error("[Push Portal] Error al desactivar las notificaciones:", err);
    return false;
  }
}

/** Envía una notificación de prueba al usuario actual (todos sus dispositivos). */
export async function enviarNotificacionDePrueba() {
  const { data } = await clientePortal.post("/api/portal/notificaciones/test");
  return data;
}
