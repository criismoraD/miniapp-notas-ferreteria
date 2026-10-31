/**
 * Ruta protegida del portal: redirige a /ingresar si no hay sesion activa.
 *
 * ATENCION: esto es solo una conveniencia de UX. La seguridad real vive en el
 * backend, que valida el JWT y el rol en cada endpoint del portal. Ocultar
 * una ruta aqui NO reemplaza esa validacion.
 */

import { Navigate } from "react-router-dom";
import { useAutenticacionPortal } from "@/contexto/ContextoAutenticacionPortal";

export function RutaProtegidaPortal({ children }) {
  const { estaAutenticado, cargandoSesion } = useAutenticacionPortal();

  if (cargandoSesion) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-muted-foreground">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
        <p className="text-sm">Verificando tu sesion...</p>
      </div>
    );
  }

  if (!estaAutenticado) {
    return <Navigate to="/ingresar" replace />;
  }

  return children;
}
