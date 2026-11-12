import { useEffect, useState } from "react";
import { RefreshCw, X, Smartphone } from "lucide-react";
import { esAplicacionAndroidNativa } from "@/lib/gestorFcmPortal";

const CLAVE_AVISO = "cea_portal_apk_aviso_visto";
const RUTA_UPDATE = "/app-update.json";

function versionMenor(actual, ultima) {
  const a = (actual ?? "0").split(".").map((n) => parseInt(n, 10) || 0);
  const u = (ultima ?? "0").split(".").map((n) => parseInt(n, 10) || 0);
  const len = Math.max(a.length, u.length);
  for (let i = 0; i < len; i++) {
    const d = a[i] ?? 0;
    const b = u[i] ?? 0;
    if (d < b) return true;
    if (d > b) return false;
  }
  return false;
}

/**
 * Aviso de actualización de la APK (solo dentro de la app nativa).
 *
 * Si la versión instalada es menor que la última publicada en
 * /app-update.json, se muestra un banner con un botón "Actualizar" que abre
 * el enlace de descarga. El banner se puede silenciar hasta la siguiente
 * versión publicada (no bloquea el uso, solo insiste).
 */
export function AvisoActualizacion() {
  const [info, setInfo] = useState(null);
  const [oculto, setOculto] = useState(() => {
    try {
      return localStorage.getItem(CLAVE_AVISO);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!esAplicacionAndroidNativa()) return;
    let cancelado = false;
    (async () => {
      try {
        const respuesta = await fetch(RUTA_UPDATE, { cache: "no-store" });
        if (!respuesta.ok) return;
        const datos = await respuesta.json();
        if (cancelado) return;
        const instalada = window.PortalNativo?.obtenerVersion?.() ?? "0";
        if (versionMenor(instalada, datos.latest) && oculto !== datos.latest) {
          setInfo({ ...datos, instalada });
        }
      } catch {
        // Sin red o JSON roto: no insistimos.
      }
    })();
    return () => {
      cancelado = true;
    };
  }, [oculto]);

  if (!info) return null;

  return (
    <div className="mb-4 flex flex-col gap-2 rounded-xl border border-[#D4AF37]/50 bg-gradient-to-r from-[#FFFCF0] to-[#FBF6DE] px-4 py-3 text-slate-800 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F265C] text-[#F3E5AB]">
          <Smartphone className="h-4 w-4" strokeWidth={2} />
        </span>
        <div className="text-[13px] leading-snug">
          <p className="font-bold text-[#0F265C]">Hay una versión nueva disponible</p>
          <p className="mt-0.5 text-slate-600">
            Tienes la v{info.instalada}. La última es la v{info.latest}. Actualiza y seguirás con el mismo acceso.
          </p>
          {info.notas && <p className="mt-1 text-xs text-slate-500">{info.notas}</p>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 pl-11 sm:pl-0">
        <a
          href={info.url}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F265C] px-3.5 py-2 text-xs font-bold text-[#FCEEB5] shadow-xs transition hover:bg-[#071739]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Actualizar
        </a>
        <button
          type="button"
          onClick={() => {
            try {
              localStorage.setItem(CLAVE_AVISO, info.latest);
            } catch {
              // Sin localStorage: el aviso reaparece en la próxima visita.
            }
            setInfo(null);
          }}
          aria-label="Recordar más tarde"
          title="Recordar más tarde"
          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
