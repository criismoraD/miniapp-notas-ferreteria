/**
 * Guardia por rol del portal: redirige a la pantalla inicial del otro rol.
 *
 * ATENCION: esto es solo UX. La seguridad real vive en el backend, que valida
 * el JWT y el rol en cada endpoint. Ocultar una ruta aqui NO reemplaza eso.
 */

import { Navigate } from "react-router-dom";
import { useAutenticacionPortal } from "@/contexto/ContextoAutenticacionPortal";

export function RutaPorRol({ roles, destino, children }) {
  const { usuario, cargandoSesion } = useAutenticacionPortal();

  if (cargandoSesion || !usuario) return children;
  if (roles.includes(usuario.rol)) return children;
  return <Navigate to={destino} replace />;
}
