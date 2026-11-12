/**
 * Ruta protegida del portal: redirige a /ingresar si no hay sesion activa.
 *
 * ATENCION: esto es solo una conveniencia de UX. La seguridad real vive en el
 * backend, que valida el JWT y el rol en cada endpoint del portal. Ocultar
 * una ruta aqui NO reemplaza esa validacion.
 */

import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAutenticacionPortal } from "@/contexto/ContextoAutenticacionPortal";
import { RotateCcw, LogIn } from "lucide-react";

export function RutaProtegidaPortal({ children }) {
  const { estaAutenticado, cargandoSesion, cerrarSesion } = useAutenticacionPortal();
  const [demorando, setDemorando] = useState(false);

  useEffect(() => {
    let temporizador;
    if (cargandoSesion) {
      temporizador = setTimeout(() => setDemorando(true), 3500);
    } else {
      setDemorando(false);
    }
    return () => clearTimeout(temporizador);
  }, [cargandoSesion]);

  if (cargandoSesion) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-muted-foreground p-4 text-center">
        <span className="h-9 w-9 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
        <p className="text-sm font-medium text-slate-700">Verificando tu sesión...</p>
        {demorando && (
          <div className="mt-3 flex flex-col items-center gap-2.5 max-w-sm rounded-xl border border-slate-200 bg-white p-4 shadow-sm animate-in fade-in zoom-in-95 duration-200">
            <p className="text-xs text-slate-600">
              La verificación está tardando más de lo usual. Puedes reintentar o volver a identificarte.
            </p>
            <div className="flex items-center gap-2 mt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reintentar
              </button>
              <button
                type="button"
                onClick={() => {
                  cerrarSesion();
                  window.location.href = "/ingresar";
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F265C] px-3 py-1.5 text-xs font-bold text-white hover:brightness-110 transition-all"
              >
                <LogIn className="h-3.5 w-3.5" /> Iniciar Sesión
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!estaAutenticado) {
    return <Navigate to="/ingresar" replace />;
  }

  return children;
}
