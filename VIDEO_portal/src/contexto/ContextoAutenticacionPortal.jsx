/**
 * Contexto de autenticacion del Portal del Cliente.
 *
 * Fuente unica de verdad sobre la sesion (token, datos del usuario, estado de
 * carga). Al montar, si hay un token guardado, lo valida contra
 * GET /portal/auth/me para no mostrar una sesion que el backend ya rechazo.
 */

import { createContext, useContext, useEffect, useState } from "react";
import * as servicioAutenticacion from "@/servicios/servicioAutenticacionPortal";
import { desactivarDispositivoFcm } from "@/lib/gestorFcmPortal";

const ContextoAutenticacionPortal = createContext(null);

export function ProveedorAutenticacionPortal({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const [errorAutenticacion, setErrorAutenticacion] = useState(null);

  // Al montar: si hay token guardado, confirmar que sigue siendo valido.
  useEffect(() => {
    let activo = true;
    const token = localStorage.getItem(servicioAutenticacion.CLAVE_TOKEN_PORTAL);
    if (!token) {
      setCargandoSesion(false);
      return;
    }

    // Temporizador de seguridad: si el backend demora mas de 5s, desbloquear la interfaz
    const temporizador = setTimeout(() => {
      if (activo) {
        setCargandoSesion(false);
      }
    }, 5000);

    servicioAutenticacion
      .obtenerUsuarioActual()
      .then((datos) => {
        if (activo) setUsuario(datos);
      })
      .catch(() => {
        // Token expirado, revocado o cuenta desactivada: limpiar la sesion.
        if (activo) {
          servicioAutenticacion.cerrarSesionLocal();
          setUsuario(null);
        }
      })
      .finally(() => {
        clearTimeout(temporizador);
        if (activo) setCargandoSesion(false);
      });

    return () => {
      activo = false;
      clearTimeout(temporizador);
    };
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
    // Mejor esfuerzo: avisar al backend para desactivar el token FCM de este
    // dispositivo ANTES de borrar el token (la petición usa el JWT).
    desactivarDispositivoFcm().catch(() => {});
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
