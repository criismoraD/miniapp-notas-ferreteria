import { useEffect, useRef, useState } from "react";

import {
  IDENTIFICADOR_CLIENTE_GOOGLE,
  marcarFalloDeGoogle,
  prepararIdentidadGoogle,
  suscribirCredencialGoogle,
} from "@/lib/identidadGoogle";

/**
 * Boton oficial "Continuar con Google" (Google Identity Services).
 *
 * Misma interfaz que el BotonGoogleIdentity del backoffice
 * (frontend/src/components/BotonGoogleIdentity.jsx): este componente NO
 * inicializa Google, delega en lib/identidadGoogle.js, que lo hace una sola
 * vez por pagina. Aqui solo se dibuja el boton y se entrega el id_token al
 * padre.
 *
 * Si VITE_GOOGLE_CLIENT_ID esta vacio (o el script no carga por falta de
 * internet), no renderiza nada y el ingreso por correo sigue funcionando.
 */

/**
 * @param {object}   props
 * @param {Function} props.alIngresar    Recibe el `id_token` emitido por Google.
 * @param {string}   props.textoBoton    Etiqueta en el title del boton.
 * @param {boolean}  props.deshabilitado
 * @param {number}   props.ancho         Ancho en px (Google exige 120-400).
 */
export default function BotonGoogleIdentity({
  alIngresar,
  textoBoton = "Ingresar con Google",
  deshabilitado,
  ancho = 320,
}) {
  const [servicioDisponible, setServicioDisponible] = useState(false);
  const contenedorRef = useRef(null);
  const botonYaRenderizado = useRef(false);
  // Referencia al callback para no reinicializar Google en cada render.
  const referenciaAlIngresar = useRef(alIngresar);
  referenciaAlIngresar.current = alIngresar;

  useEffect(() => {
    if (!IDENTIFICADOR_CLIENTE_GOOGLE) return undefined;

    let sigueMontado = true;
    prepararIdentidadGoogle()
      .then((identidad) => {
        if (sigueMontado && identidad) setServicioDisponible(true);
      })
      .catch((error) => {
        marcarFalloDeGoogle();
        // No es un fallo fatal: el ingreso por correo sigue disponible.
        console.warn(`[Portal] Google Identity no disponible: ${error.message}`);
      });

    return () => {
      sigueMontado = false;
    };
  }, []);

  // Suscripcion al id_token. Se cancela al desmontar para no dejar oyentes
  // huerfanos si el componente desaparece.
  useEffect(() => {
    const cancelar = suscribirCredencialGoogle((idToken) => {
      referenciaAlIngresar.current(idToken);
    });
    return cancelar;
  }, []);

  useEffect(() => {
    if (!servicioDisponible || !contenedorRef.current || botonYaRenderizado.current) return;
    window.google.accounts.id.renderButton(contenedorRef.current, {
      theme: "outline",
      size: "large",
      width: ancho,
      text: "continue_with",
      locale: "es",
    });
    botonYaRenderizado.current = true;
  }, [servicioDisponible, ancho]);

  if (!IDENTIFICADOR_CLIENTE_GOOGLE) return null;

  return (
    <div className={deshabilitado ? "pointer-events-none opacity-50" : undefined}>
      <div ref={contenedorRef} className="flex justify-center" title={textoBoton} />
    </div>
  );
}
