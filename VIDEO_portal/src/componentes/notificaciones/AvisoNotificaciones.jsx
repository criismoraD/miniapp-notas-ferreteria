import { useState } from "react";
import { BellRing, X, Loader2 } from "lucide-react";
import {
  esPushSoportado,
  obtenerEstadoPermiso,
  solicitarPermisoYSuscribir,
} from "@/lib/gestorPushPortal";
import { esAplicacionAndroidNativa } from "@/lib/gestorFcmPortal";

const CLAVE_DESCARTE = "portal_aviso_notificaciones_descartado";
const DIAS_DE_SILENCIO = 7;

/**
 * Aviso de activación de notificaciones para el Cascarón del portal.
 *
 * Solo aparece cuando el navegador aún no decidió el permiso ('default') y el
 * usuario no descartó el aviso en los últimos 7 días. Quien acepta queda
 * activado en el mismo gesto; quien descarta no vuelve a ver el aviso hasta
 * pasado ese plazo. Si el permiso ya fue concedido o denegado, no se muestra.
 */
export function AvisoNotificaciones() {
  const [permiso, setPermiso] = useState(() =>
    esPushSoportado() ? obtenerEstadoPermiso() : "unsupported",
  );
  const [descartado, setDescartado] = useState(() => {
    try {
      const crudo = localStorage.getItem(CLAVE_DESCARTE);
      if (!crudo) return false;
      const fecha = Number(crudo);
      if (!Number.isFinite(fecha)) return false;
      const diasTranscurridos = (Date.now() - fecha) / (1000 * 60 * 60 * 24);
      return diasTranscurridos < DIAS_DE_SILENCIO;
    } catch {
      return false;
    }
  });
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState(null);

  if (permiso !== "default" || descartado || !esPushSoportado() || esAplicacionAndroidNativa()) {
    return null;
  }

  async function manejarActivacion() {
    if (ocupado) return;
    setOcupado(true);
    setError(null);
    try {
      const resultado = await solicitarPermisoYSuscribir();
      if (resultado.ok) {
        setPermiso(obtenerEstadoPermiso());
      } else {
        setError("No se concedió el permiso. Revisa el candado del navegador.");
        setPermiso(obtenerEstadoPermiso());
      }
    } catch (err) {
      setError(err.message || "No se pudieron activar las notificaciones.");
    } finally {
      setOcupado(false);
    }
  }

  function manejarDescarte() {
    try {
      localStorage.setItem(CLAVE_DESCARTE, String(Date.now()));
    } catch {
      // Sin localStorage el aviso simplemente reaparece en la próxima visita.
    }
    setDescartado(true);
  }

  return (
    <div className="mb-4 flex flex-col gap-2 rounded-xl border border-[#D4AF37]/45 bg-gradient-to-r from-[#FFFCF0] to-[#FFF8DC] px-4 py-3 text-slate-800 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F265C] text-[#F3E5AB]">
          <BellRing className="h-4 w-4" strokeWidth={2} />
        </span>
        <div className="text-[13px] leading-snug">
          <p className="font-bold text-[#0F265C]">Entérate al instante</p>
          <p className="mt-0.5 text-slate-600">
            Recibe avisos en tu celular cuando tu asesor te escriba, publique un avance o
            se registre un pago. Funciona aunque la aplicación esté cerrada.
          </p>
          {error && <p className="mt-1 text-xs font-semibold text-rose-600">{error}</p>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 pl-11 sm:pl-0">
        <button
          type="button"
          onClick={manejarActivacion}
          disabled={ocupado}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F265C] px-3.5 py-2 text-xs font-bold text-[#FCEEB5] shadow-xs transition hover:bg-[#071739] disabled:opacity-60"
        >
          {ocupado ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BellRing className="h-3.5 w-3.5" />}
          Activar
        </button>
        <button
          type="button"
          onClick={manejarDescarte}
          aria-label="Ahora no"
          title="Ahora no"
          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
