/**
 * Gestor de notificaciones FCM del PORTAL DEL CLIENTE dentro de la APK nativa.
 *
 * En la APK (pe.grupocea.portal) el push NO usa el navegador: lo entrega el
 * servicio nativo FirebaseMessagingService con la app cerrada (incluso en
 * Xiaomi/MIUI). En Chrome el portal sigue usando Web Push (ver
 * gestorPushPortal.js): aquí solo se activan los caminos cuando el puente
 * nativo está presente.
 */

import clientePortal from "@/servicios/servicioAutenticacionPortal";

/** True cuando el portal corre dentro de la APK (existe el puente nativo). */
export function esAplicacionAndroidNativa() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.PortalNativo?.esAppNativa?.())
  );
}

/**
 * Registra el token FCM de este dispositivo en el backend.
 * Silencioso: no abre permisos ni muestra avisos; se llama al montar el
 * cascarón, igual que el auto-sincronizado de Web Push.
 */
export async function registrarDispositivoFcm() {
  if (!esAplicacionAndroidNativa()) {
    return { ok: false, motivo: "No es la APK nativa" };
  }
  return new Promise((resolve) => {
    let cerrado = false;
    const terminar = (valor) => {
      if (!cerrado) {
        cerrado = true;
        resolve(valor);
      }
    };
    window.__recibirTokenFcmNativo = async (token) => {
      if (!token) return terminar({ ok: false, motivo: "El dispositivo no entregó token" });
      try {
        const { data } = await clientePortal.post("/api/portal/notificaciones/fcm-suscripcion", {
          token,
          version_aplicacion: window.PortalNativo?.obtenerVersion?.() ?? null,
          modelo_dispositivo: navigator.userAgent?.substring(0, 120) ?? null,
        });
        terminar({ ok: true, id: data?.id ?? null });
      } catch (err) {
        terminar({ ok: false, motivo: err.message });
      }
    };
    try {
      window.PortalNativo?.solicitarTokenFcm?.();
    } catch (err) {
      terminar({ ok: false, motivo: err.message });
    }
    setTimeout(() => terminar({ ok: false, motivo: "El dispositivo no respondió a tiempo" }), 8000);
  });
}

/** Desactiva el token de este dispositivo al cerrar sesión. */
export async function desactivarDispositivoFcm() {
  if (!esAplicacionAndroidNativa()) return false;
  try {
    const token = window.PortalNativo?.obtenerTokenFcm?.();
    if (!token) return false;
    await clientePortal.post("/api/portal/notificaciones/fcm-desuscripcion", { token });
    return true;
  } catch {
    return false;
  }
}
