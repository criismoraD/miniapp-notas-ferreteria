/**
 * Contexto de autenticacion del Portal del Cliente.
 *
 * Fuente unica de verdad sobre la sesion (token, datos del usuario, estado de
 * carga). Al montar, si hay un token guardado, lo valida contra
 * GET /portal/auth/me para no mostrar una sesion que el backend ya rechazo.
 */

import { createContext, useContext, useEffect, useState } from "react";
import * as servicioAutenticacion from "@/servicios/servicioAutenticacionPortal";

const ContextoAutenticacionPortal = createContext(null);

export function ProveedorAutenticacionPortal({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const [errorAutenticacion, setErrorAutenticacion] = useState(null);

  // Al montar: si hay token guardado, confirmar que sigue siendo valido.
  useEffect(() => {
    const token = localStorage.getItem(servicioAutenticacion.CLAVE_TOKEN_PORTAL);
    if (!token) {
      setCargandoSesion(false);
      return;
    }

    servicioAutenticacion
      .obtenerUsuarioActual()
      .then((datos) => setUsuario(datos))
      .catch(() => {
        // Token expirado, revocado o cuenta desactivada: limpiar la sesion.
        servicioAutenticacion.cerrarSesionLocal();
        setUsuario(null);
      })
      .finally(() => setCargandoSesion(false));
  }, []);

  /** Login por correo. Lanza Error con el mensaje ya traducido del backend. */
  async function iniciarSesionConCorreo(correo, contrasena) {
    setErrorAutenticacion(null);
    const datos = await servicioAutenticacion.iniciarSesionConCorreo(correo, contrasena);
    localStorage.setItem(servicioAutenticacion.CLAVE_TOKEN_PORTAL, datos.access_token);
    setUsuario(datos.usuario);
    return datos.usuario;
  }

  /** Login por Google con el id_token emitido por Google Identity Services. */
  async function iniciarSesionConGoogle(idToken) {
    setErrorAutenticacion(null);
    const datos = await servicioAutenticacion.iniciarSesionConGoogle(idToken);
    localStorage.setItem(servicioAutenticacion.CLAVE_TOKEN_PORTAL, datos.access_token);
    setUsuario(datos.usuario);
    return datos.usuario;
  }

  function cerrarSesion() {
    servicioAutenticacion.cerrarSesionLocal();
    setUsuario(null);
  }

  return (
    <ContextoAutenticacionPortal.Provider
      value={{
        usuario,
        estaAutenticado: Boolean(usuario),
        cargandoSesion,
        errorAutenticacion,
        iniciarSesionConCorreo,
        iniciarSesionConGoogle,
        cerrarSesion,
      }}
    >
      {children}
    </ContextoAutenticacionPortal.Provider>
  );
}

export function useAutenticacionPortal() {
  const contexto = useContext(ContextoAutenticacionPortal);
  if (!contexto) {
    throw new Error(
      "useAutenticacionPortal debe usarse dentro de un <ProveedorAutenticacionPortal>",
    );
  }
  return contexto;
}
