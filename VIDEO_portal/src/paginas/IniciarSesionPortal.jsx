import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Lock,
  User,
  Check,
  AlertCircle,
} from "lucide-react";
import { useAutenticacionPortal } from "@/contexto/ContextoAutenticacionPortal";
import { Boton } from "@/componentes/comunes/Boton";
import { CampoConIcono } from "@/componentes/comunes/CampoConIcono";
import BotonGoogleIdentity from "@/componentes/autenticacion/BotonGoogleIdentity";
import { IDENTIFICADOR_CLIENTE_GOOGLE } from "@/lib/identidadGoogle";

/**
 * Fondo del login del Portal.
 *
 * FONDO_ultrawide_Portal.png es una escena de oficina en formato panoramico
 * (1983x793). El layout sigue la referencia de diseno: la foto ocupa toda la
 * pantalla y encima va el panel de marca a la izquierda y la tarjeta de ingreso
 * a la derecha, con el azul corporativo de la marca.
 *
 * OJO: el archivo tiene el logo y el lema YA pintados en la pared del fondo.
 * Por eso el panel de marca de abajo NO dibuja el logo otra vez (se veria doble):
 * solo pone el nombre de la empresa y la frase de arranque.
 */
const FONDO_PORTAL = "/FONDO_ultrawide_Portal.png";

/** Panel de marca de la izquierda: solo texto sobre la pared del fondo. */
function PanelDeMarca() {
  return (
    <div className="relative hidden w-[46%] shrink-0 flex-col justify-between p-10 lg:flex xl:p-14">
      {/* Velo azul para que el texto blanco se lea sobre la foto. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[hsl(var(--brand-ink))] via-[hsl(var(--brand-ink))]/88 to-[hsl(var(--brand-ink))]/35" />

      <div className="relative">
        {/* Franja dorada de la esquina, como en la referencia de marca. */}
        <div className="absolute -left-10 -top-10 h-40 w-64 bg-[hsl(var(--brand-gold))] opacity-90 [clip-path:polygon(0_0,100%_0,42%_100%,0_100%)]" />
      </div>

      <div className="relative">
        <p className="font-display text-[34px] font-bold leading-none tracking-[0.04em] text-white xl:text-[40px]">
          GROUP <span className="text-[hsl(var(--brand-gold))]">CEA</span>
        </p>

        <div className="mt-6 flex items-center gap-3">
          <span className="h-px w-14 bg-[hsl(var(--brand-gold))]" />
          <span className="font-display text-[15px] tracking-[0.3em] text-white/90">
            PORTAL DEL CLIENTE
          </span>
          <span className="h-px flex-1 bg-[hsl(var(--brand-gold))]/50" />
        </div>

        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/75">
          Consulta el avance de tu tesis, descarga tus entregas y conversa con tu
          asesor sin salir de aqui.
        </p>
      </div>

      {/* Cita de cierre, alineada al borde como en la referencia. */}
      <div className="relative border-l-[3px] border-[hsl(var(--brand-gold))] pl-5">
        <p className="font-display text-[17px] font-semibold leading-snug text-white xl:text-[19px]">
          El conocimiento
          <br />
          que impulsa
          <br />
          tus metas
        </p>
      </div>
    </div>
  );
}


export default function IniciarSesionPortal() {
  const { estaAutenticado, iniciarSesionConCorreo, iniciarSesionConGoogle } =
    useAutenticacionPortal();
  const navegar = useNavigate();

  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [cargandoGoogle, setCargandoGoogle] = useState(false);
  const [error, setError] = useState(null);

  // Si ya hay sesion activa, no tiene sentido mostrar el formulario.
  if (estaAutenticado) return <Navigate to="/" replace />;

  const operacionEnCurso = cargando || cargandoGoogle;

  async function manejarEnvio(evento) {
    evento.preventDefault();
    setError(null);

    const correoNormalizado = correo.trim().toLowerCase();
    if (!correoNormalizado || !contrasena) {
      setError("Ingresa tu correo y contrasena.");
      return;
    }

    setCargando(true);
    try {
      await iniciarSesionConCorreo(correoNormalizado, contrasena);
      navegar("/", { replace: true });
    } catch (errorDeLogin) {
      setError(errorDeLogin.message);
    } finally {
      setCargando(false);
    }
  }

  async function manejarCredencialDeGoogle(identificadorToken) {
    setError(null);
    setCargandoGoogle(true);
    try {
      await iniciarSesionConGoogle(identificadorToken);
      navegar("/", { replace: true });
    } catch (errorDeGoogle) {
      setError(errorDeGoogle.message);
    } finally {
      setCargandoGoogle(false);
    }
  }

  // Layout de la referencia de diseno del Portal:
  //   FONDO_ultrawide_Portal.png a pantalla completa (foto panoramica de oficina),
  //   panel de marca a la izquierda y tarjeta de ingreso blanca a la derecha.
  // El fondo ya trae el logo y el lema pintados en la pared, asi que el panel de
  // marca solo anade texto y no duplica la imagen del logo.
  return (
    <div
      className="relative flex min-h-screen bg-[hsl(var(--brand-ink))] bg-cover bg-center"
      style={{ backgroundImage: `url('${FONDO_PORTAL}')` }}
    >
      {/* Velo general: baja el brillo de la foto para que la tarjeta resalte. */}
      <div className="pointer-events-none absolute inset-0 bg-[hsl(var(--brand-ink))]/35" />

      <div className="relative flex w-full flex-col lg:flex-row">
        <PanelDeMarca />

        {/* --- Columna derecha: tarjeta de ingreso --- */}
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[430px] overflow-hidden rounded-2xl bg-card shadow-[0_32px_70px_-28px_rgba(7,27,51,0.55)]">
            <div className="px-8 pb-8 pt-9 sm:px-10">
              <h1 className="font-display text-[26px] font-bold text-foreground">
                Iniciar sesion
              </h1>
              <p className="mt-1.5 text-[13.5px] text-muted-foreground">
                Accede a tu cuenta y continua con tu formacion profesional
              </p>

              <form onSubmit={manejarEnvio} className="mt-7 space-y-4">
                {/* type="text" y no "email": el portal acepta tambien el
                    identificador corporativo (ChristianM@GrupoCea.com) y el
                    nombre de usuario corto. Con type="email" el navegador
                    bloqueaba el envio de cualquier valor sin formato de correo
                    antes de llegar al backend. */}
                <CampoConIcono
                  id="correo"
                  icon={User}
                  type="text"
                  inputMode="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Correo electronico o usuario"
                  value={correo}
                  onChange={(evento) => setCorreo(evento.target.value)}
                  disabled={operacionEnCurso}
                  required
                  autoFocus={!IDENTIFICADOR_CLIENTE_GOOGLE}
                />

                <div className="relative">
                  <CampoConIcono
                    id="contrasena"
                    icon={Lock}
                    type={mostrarContrasena ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Contrasena"
                    value={contrasena}
                    onChange={(evento) => setContrasena(evento.target.value)}
                    disabled={operacionEnCurso}
                    required
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarContrasena((visible) => !visible)}
                    className="absolute inset-y-0 right-4 flex items-center text-muted-foreground hover:text-foreground"
                    tabIndex={-1}
                    aria-label={mostrarContrasena ? "Ocultar contrasena" : "Mostrar contrasena"}
                  >
                    {mostrarContrasena ? (
                      <EyeOff className="h-[18px] w-[18px]" />
                    ) : (
                      <Eye className="h-[18px] w-[18px]" />
                    )}
                  </button>
                </div>

                {/* Recordarme: es puramente visual. El backend emite un JWT sin
                    estado y el token vive en localStorage, asi que marcar la
                    casilla no cambia la sesion; se deja como referencia de marca
                    en lugar de prometer algo que no ocurre. */}
                <label className="flex cursor-pointer select-none items-center gap-2.5 text-[13px] text-muted-foreground">
                  <span className="flex h-[18px] w-[18px] items-center justify-center rounded border border-input bg-card">
                    <Check className="h-3 w-3 text-[hsl(var(--brand-gold))]" />
                  </span>
                  Recordarme
                </label>

                {error && (
                  <div
                    role="alert"
                    className="animate-aparicion-suave flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <Boton
                  type="submit"
                  disabled={operacionEnCurso}
                  className="h-[50px] w-full bg-[hsl(var(--brand-gold))] text-[15px] text-[#071b33] hover:brightness-95"
                >
                  {cargando ? (
                    <>
                      <Loader2 className="h-[18px] w-[18px] animate-spin" />
                      Ingresando...
                    </>
                  ) : (
                    "Ingresar"
                  )}
                </Boton>
              </form>

              {IDENTIFICADOR_CLIENTE_GOOGLE && (
                <div className="mt-5 space-y-4">
                  <div className="flex items-center gap-3" aria-hidden="true">
                    <span className="h-px flex-1 bg-border" />
                    <span className="text-xs font-medium text-muted-foreground">
                      o con tu correo
                    </span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                  <BotonGoogleIdentity
                    alIngresar={manejarCredencialDeGoogle}
                    textoBoton="Ingresar con Google"
                    deshabilitado={operacionEnCurso}
                  />
                </div>
              )}

              <div className="mt-6 border-t border-border pt-5 text-center">
                <p className="text-[13px] text-muted-foreground">
                  Si todavia no tienes acceso, tu correo aun no esta registrado.
                  Escribenos y lo activamos.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

