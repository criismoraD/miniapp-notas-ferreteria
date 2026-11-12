import { useEffect, useState } from "react";
import {
  BellRing,
  BellOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Send,
  Smartphone,
} from "lucide-react";
import { Tarjeta } from "@/componentes/comunes/Tarjeta";
import { Boton } from "@/componentes/comunes/Boton";
import {
  esPushSoportado,
  obtenerEstadoPermiso,
  estaSuscritoPush,
  solicitarPermisoYSuscribir,
  desuscribirPush,
  enviarNotificacionDePrueba,
} from "@/lib/gestorPushPortal";
import {
  esAplicacionAndroidNativa,
  registrarDispositivoFcm,
} from "@/lib/gestorFcmPortal";

/**
 * Tarjeta "Notificaciones en tu celular" de Mi Cuenta.
 *
 * Dos caminos según dónde corra el portal:
 *  - APK nativa: registra el token FCM con el puente `PortalNativo` (los
 *    avisos llegan con la app cerrada, incluso en MIUI/HyperOS).
 *  - Navegador: suscripción Web Push (Chrome).
 */
export function TarjetaNotificaciones() {
  // El camino se decide una vez por montaje y no cambia; los hooks de cada
  // variante viven en su propio componente para respetar el orden de hooks.
  if (esAplicacionAndroidNativa()) {
    return <TarjetaNotificacionesApK />;
  }
  return <TarjetaNotificacionesWeb />;
}

function TarjetaNotificacionesApK() {
  const [vinculando, setVinculando] = useState(false);
  const [vinculado, setVinculado] = useState(null); // null=pendiente, true/false
  const [mensaje, setMensaje] = useState(null);

  async function vincularDispositivoFcm() {
    if (vinculando) return;
    setVinculando(true);
    const resultado = await registrarDispositivoFcm();
    if (resultado.ok) {
      setVinculado(true);
      setMensaje("Este dispositivo quedó vinculado a tus notificaciones.");
    } else {
      setVinculado(false);
      setMensaje(resultado.motivo || "No se pudo vincular el dispositivo.");
    }
    setVinculando(false);
  }

  useEffect(() => {
    // Registro silencioso al entrar: si ya estuvo vinculado, se renueva.
    setVinculando(true);
    registrarDispositivoFcm().then((resultado) => {
      if (resultado.ok) {
        setVinculado(true);
        setMensaje("Este dispositivo quedó vinculado a tus notificaciones.");
      } else {
        setVinculado(false);
        setMensaje(resultado.motivo || "No se pudo vincular el dispositivo.");
      }
      setVinculando(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Tarjeta className="animate-aparicion-suave p-6 space-y-4">
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
          <Smartphone className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-[15px] font-bold text-foreground flex items-center gap-2">
            Notificaciones de la aplicación
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            Recibes un aviso en la barra del celular cuando tu asesor te escriba, publique
            un avance de tu tesis o se registre un pago de tu cronograma — incluso con la
            aplicación cerrada, gracias a Firebase Cloud Messaging.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm">
        {vinculado === true ? (
          <>
            <BellRing className="h-4 w-4 text-emerald-600" strokeWidth={2} />
            <span className="font-semibold text-emerald-700">
              Este dispositivo está vinculado.
            </span>
          </>
        ) : (
          <>
            {vinculando ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            ) : (
              <Smartphone className="h-4 w-4 text-muted-foreground" strokeWidth={2} />
            )}
            <span className="font-semibold text-muted-foreground">
              {vinculando ? "Vinculando este dispositivo…" : "Aún no vinculado"}
            </span>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Boton onClick={vincularDispositivoFcm} deshabilitado={vinculando}>
          {vinculando ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />}
          {vinculado === true ? "Volver a vincular" : "Vincular dispositivo"}
        </Boton>
      </div>

      {mensaje && (
        <div
          className={`flex items-start gap-2 rounded-xl p-3 text-sm ${
            vinculado
              ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {vinculado ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{mensaje}</span>
        </div>
      )}
    </Tarjeta>
  );
}

function TarjetaNotificacionesWeb() {
  const [permiso, setPermiso] = useState(() => obtenerEstadoPermiso());
  const [suscrito, setSuscrito] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelado = false;
    (async () => {
      const activo = await estaSuscritoPush();
      if (!cancelado) setSuscrito(activo);
    })();
    return () => {
      cancelado = true;
    };
  }, []);

  async function manejarActivacion() {
    if (ocupado) return;
    setOcupado(true);
    setError(null);
    setMensaje(null);
    try {
      const resultado = await solicitarPermisoYSuscribir();
      if (resultado.ok) {
        setPermiso(obtenerEstadoPermiso());
        setSuscrito(true);
        setMensaje("Notificaciones activadas en este dispositivo.");
      } else {
        setError("No concedimos el permiso. Revisa la configuración de notificaciones del navegador.");
        setPermiso(obtenerEstadoPermiso());
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }

  async function manejarDesactivacion() {
    if (ocupado) return;
    setOcupado(true);
    setError(null);
    setMensaje(null);
    const ok = await desuscribirPush();
    if (ok) {
      setSuscrito(false);
      setMensaje("Notificaciones desactivadas en este dispositivo.");
    } else {
      setError("No se pudieron desactivar las notificaciones en este dispositivo.");
    }
    setOcupado(false);
  }

  async function manejarPrueba() {
    if (ocupado) return;
    setOcupado(true);
    setError(null);
    setMensaje(null);
    try {
      const data = await enviarNotificacionDePrueba();
      setMensaje(data?.mensaje || "Notificación de prueba enviada.");
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }

  const soportado = esPushSoportado();

  return (
    <Tarjeta className="animate-aparicion-suave p-6 space-y-4">
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
          <Smartphone className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-[15px] font-bold text-foreground flex items-center gap-2">
            Notificaciones en tu celular
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            Recibe un aviso en la barra del celular cuando tu asesor te escriba, publique
            un avance de tu tesis o se registre un pago de tu cronograma. Funciona en el
            portal web y en la aplicación Android, incluso con la aplicación cerrada.
          </p>
        </div>
      </div>

      {!soportado && (
        <p className="flex items-start gap-2 rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Este navegador no soporta notificaciones push. Si estás en el celular, abre el
            portal con Chrome o instala la aplicación Android del portal.
          </span>
        </p>
      )}

      {soportado && permiso === "denied" && (
        <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            El navegador bloqueó las notificaciones del portal. Para volver a permitirlas:
            configuración del sitio (candado de la barra de direcciones) &gt; Notificaciones
            &gt; Permitir. En Android: Ajustes &gt; Aplicaciones &gt; GROUP CEA &gt; Notificaciones.
          </span>
        </p>
      )}

      {soportado && permiso !== "denied" && suscrito !== null && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            {suscrito ? (
              <>
                <BellRing className="h-4 w-4 text-emerald-600" strokeWidth={2} />
                <span className="font-semibold text-emerald-700">
                  Activadas en este dispositivo
                </span>
              </>
            ) : (
              <>
                <BellOff className="h-4 w-4 text-muted-foreground" strokeWidth={2} />
                <span className="font-semibold text-muted-foreground">
                  Aún no activadas en este dispositivo
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!suscrito ? (
              <Boton onClick={manejarActivacion} deshabilitado={ocupado}>
                {ocupado ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />}
                Activar
              </Boton>
            ) : (
              <>
                <Boton variante="contorno" onClick={manejarPrueba} deshabilitado={ocupado}>
                  {ocupado ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Enviar prueba
                </Boton>
                <Boton variante="contorno" onClick={manejarDesactivacion} deshabilitado={ocupado}>
                  <BellOff className="h-4 w-4" />
                  Desactivar
                </Boton>
              </>
            )}
          </div>
        </div>
      )}

      {soportado && permiso !== "denied" && suscrito === null && (
        <div className="flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Comprobando este dispositivo...
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {mensaje && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{mensaje}</span>
        </div>
      )}
    </Tarjeta>
  );
}
