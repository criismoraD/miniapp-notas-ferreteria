import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, BadgeCheck, KeyRound, LogOut, Loader2, AlertCircle, Trash2, ChevronDown, Lock, ShieldCheck } from "lucide-react";
import { useAutenticacionPortal } from "@/contexto/ContextoAutenticacionPortal";
import { Tarjeta } from "@/componentes/comunes/Tarjeta";
import { Boton } from "@/componentes/comunes/Boton";
import BotonGoogleIdentity from "@/componentes/autenticacion/BotonGoogleIdentity";
import { IDENTIFICADOR_CLIENTE_GOOGLE } from "@/lib/identidadGoogle";
import { TarjetaNotificaciones } from "@/componentes/notificaciones/TarjetaNotificaciones";
import * as servicioAutenticacion from "@/servicios/servicioAutenticacionPortal";
import { obtenerEtiquetaDeRol, ROLES_DEL_PORTAL } from "@/lib/utilidades";

/** Fila etiqueta / valor de la ficha de la cuenta. */
function FilaDato({ icono: Icono, etiqueta, valor, descripcion }) {
  return (
    <div className="flex items-start gap-4 py-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
        <Icono className="h-[18px] w-[18px]" strokeWidth={1.75} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {etiqueta}
        </p>
        <p className="mt-0.5 break-words text-[15px] font-semibold text-foreground">{valor}</p>
        {descripcion && (
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{descripcion}</p>
        )}
      </div>
    </div>
  );
}

export default function MiCuenta() {
  const { usuario, cerrarSesion } = useAutenticacionPortal();
  const navegar = useNavigate();

  function manejarCierreDeSesion() {
    cerrarSesion();
    navegar("/ingresar", { replace: true });
  }

  const definicionRol = ROLES_DEL_PORTAL[usuario?.rol];

  // --- Vinculacion de cuentas de Google (Mi acceso con Google) ---
  const [miVinculacion, setMiVinculacion] = useState(null);
  const [cargandoVinculacion, setCargandoVinculacion] = useState(false);
  const [previsualizando, setPrevisualizando] = useState(false);
  const [vinculando, setVinculando] = useState(false);
  const [revocando, setRevocando] = useState(false);
  const [errorVinculacion, setErrorVinculacion] = useState(null);
  const [vinculoAPrevisualizar, setVinculoAPrevisualizar] = useState(null);
  const [cuentaARevocar, setCuentaARevocar] = useState(null);

  async function cargarVinculacion() {
    setCargandoVinculacion(true);
    try {
      setMiVinculacion(await servicioAutenticacion.obtenerMiVinculacionGoogle());
    } catch {
      setMiVinculacion(null);
    } finally {
      setCargandoVinculacion(false);
    }
  }

  useEffect(() => {
    cargarVinculacion();
  }, []);

  // --- Cambio de contrasena propio (Mi Cuenta) ---
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [passwordConfirmacion, setPasswordConfirmacion] = useState("");
  const [cambiandoPassword, setCambiandoPassword] = useState(false);
  const [errorPassword, setErrorPassword] = useState(null);
  const [exitoPassword, setExitoPassword] = useState(null);

  async function confirmarCambioDePassword(evento) {
    evento.preventDefault();
    setErrorPassword(null);
    setExitoPassword(null);
    if (passwordNueva.length < 8) {
      setErrorPassword("La nueva contrasena debe tener al menos 8 caracteres.");
      return;
    }
    if (passwordNueva !== passwordConfirmacion) {
      setErrorPassword("La nueva contrasena y su confirmacion no coinciden.");
      return;
    }
    setCambiandoPassword(true);
    try {
      await servicioAutenticacion.cambiarMiContrasena(
        passwordActual,
        passwordNueva,
        passwordConfirmacion
      );
      setExitoPassword("Contrasena actualizada. Estamos cerrando tu sesion...");
      setPasswordActual("");
      setPasswordNueva("");
      setPasswordConfirmacion("");
      // El cambio invalida la sesion previa (la huella del token deja de
      // coincidir en el backend): cerramos sesion y volvemos al login.
      setTimeout(() => {
        cerrarSesion();
        navegar("/ingresar", { replace: true });
      }, 2500);
    } catch (err) {
      setErrorPassword(err.message);
    } finally {
      setCambiandoPassword(false);
    }
  }

  async function manejarGoogleElegido(idToken) {
    setErrorVinculacion(null);
    setPrevisualizando(true);
    try {
      const previsualizacion = await servicioAutenticacion.previsualizarVinculoGoogle(idToken);
      setVinculoAPrevisualizar(previsualizacion);
    } catch (err) {
      setErrorVinculacion(err.message);
    } finally {
      setPrevisualizando(false);
    }
  }

  async function confirmarVinculo() {
    if (!vinculoAPrevisualizar || vinculando) return;
    setErrorVinculacion(null);
    setVinculando(true);
    try {
      setMiVinculacion(await servicioAutenticacion.vincularMiCuentaGoogle(vinculoAPrevisualizar.confirmacion_token));
      setVinculoAPrevisualizar(null);
      await cargarVinculacion();
    } catch (err) {
      setErrorVinculacion(err.message);
    } finally {
      setVinculando(false);
    }
  }

  async function confirmarRevocar() {
    if (!cuentaARevocar || revocando) return;
    setErrorVinculacion(null);
    setRevocando(true);
    try {
      await servicioAutenticacion.revocarMiCuentaGoogle(cuentaARevocar.id);
      setMiVinculacion(await servicioAutenticacion.obtenerMiVinculacionGoogle());
      setCuentaARevocar(null);
      await cargarVinculacion();
    } catch (err) {
      setErrorVinculacion(err.message);
    } finally {
      setRevocando(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="animate-aparicion-suave">
        <h1 className="font-display text-3xl font-bold text-foreground">Mi Cuenta</h1>
        <p className="mt-2 text-muted-foreground">
          Estos son los datos con los que GROUP CEA te tiene registrado.
        </p>
      </header>

      <Tarjeta className="animate-aparicion-suave divide-y divide-border px-6">
        <FilaDato
          icono={Mail}
          etiqueta="Correo electronico"
          valor={usuario?.email ?? "-"}
          descripcion="Es el correo de contacto con el que GROUP CEA te tiene registrado y donde te avisaremos de tus novedades."
        />
        {/* El identificador de acceso es distinto del correo de contacto:
            se muestra aparte para que nadie confunda con que "entra" con el
            correo institucional cuando en realidad usa su Gmail vinculado. */}
        {usuario?.nombre_usuario && (
          <FilaDato
            icono={KeyRound}
            etiqueta="Usuario de acceso"
            valor={usuario.nombre_usuario}
            descripcion="Puedes iniciar sesion con este identificador y tu contrasena, o con tu cuenta de Google vinculada."
          />
        )}
        <FilaDato
          icono={BadgeCheck}
          etiqueta="Tipo de usuario"
          valor={obtenerEtiquetaDeRol(usuario?.rol)}
          descripcion={definicionRol?.descripcion}
        />
      </Tarjeta>

      {/* Notificaciones push (Web Push / VAPID): llegan aunque la app esté
          cerrada; se administran por dispositivo. */}
      <TarjetaNotificaciones />

      {/* Cuenta de Google vinculada (solo se permite una por usuario) */}
      <Tarjeta className="animate-aparicion-suave p-6 space-y-4">
        <div>
          <h2 className="font-display text-[15px] font-bold text-foreground flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-primary" strokeWidth={1.75} />
            Cuenta de Google vinculada
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            Puedes vincular una cuenta de Google para entrar directamente al portal. Solo se permite una por usuario.
          </p>
        </div>

        {cargandoVinculacion ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Cargando...
          </div>
        ) : (miVinculacion?.cuentas ?? []).length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Todavia no has vinculado tu cuenta de Google.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {(miVinculacion?.cuentas ?? []).map((cuenta) => (
              <li key={cuenta.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{cuenta.email_google}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    Vinculada por {cuenta.origen === "AUTOVINCULO" ? "ti" : "un administrador"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setErrorVinculacion(null);
                    setCuentaARevocar(cuenta);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Quitar
                </button>
              </li>
            ))}
          </ul>
        )}

        {IDENTIFICADOR_CLIENTE_GOOGLE && (miVinculacion?.cuentas ?? []).length === 0 ? (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Vincular mi cuenta de Google</h3>
            <div className="flex justify-center">
              <BotonGoogleIdentity
                alIngresar={manejarGoogleElegido}
                textoBoton="Vincular mi cuenta de Google"
                deshabilitado={previsualizando || vinculando}
                ancho={320}
              />
            </div>
            {previsualizando && (
              <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Comprobando tu cuenta de Google...
              </p>
            )}
            {vinculando && (
              <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Vinculando...
              </p>
            )}
            <p className="flex items-start gap-2 rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                El boton de Google aparece precargado con la ultima cuenta usada en este navegador. Si no es la
                tuya, pulsa la flecha <ChevronDown className="inline h-3 w-3" aria-hidden="true" /> que lleva a la
                derecha para elegir la correcta.
              </span>
            </p>
          </div>
        ) : (miVinculacion?.cuentas ?? []).length > 0 ? (
          <p className="flex items-start gap-2 rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Ya tienes tu cuenta de Google vinculada. Para usar otra, primero quita la actual
              (no te preocupes: siempre puedes volver a vincularla despues).
            </span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            El acceso con Google no esta configurado en este servidor.
          </p>
        )}

        {errorVinculacion && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorVinculacion}</span>
          </div>
        )}
      </Tarjeta>

      {/* Cambio de contrasena propio: distinto del restablecimiento del
          administrador. Aqui el usuario demuestra quien es porque conoce su
          contrasena actual; el admin, en cambio, la fija sin conocerla. */}
      <Tarjeta className="animate-aparicion-suave p-6 space-y-4">
        <div>
          <h2 className="font-display text-[15px] font-bold text-foreground flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" strokeWidth={1.75} />
            Cambiar contrasena
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            Se exige tu contrasena actual como medida de seguridad: si alguien
            aprovecha tu sesion abierta, no podra cambiarla sin conocerla. Al
            actualizarla se cierra esta sesion y tendras que entrar de nuevo con
            la nueva.
          </p>
        </div>

        <form onSubmit={confirmarCambioDePassword} className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm">
            <span className="font-semibold text-foreground">Contrasena actual</span>
            <input
              type="password"
              value={passwordActual}
              onChange={(e) => setPasswordActual(e.target.value)}
              autoComplete="current-password"
              required
              className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-primary/50"
            />
          </label>
          <label className="text-sm">
            <span className="font-semibold text-foreground">Nueva contrasena</span>
            <input
              type="password"
              value={passwordNueva}
              onChange={(e) => setPasswordNueva(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
              className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-primary/50"
            />
          </label>
          <label className="text-sm">
            <span className="font-semibold text-foreground">Confirmar nueva</span>
            <input
              type="password"
              value={passwordConfirmacion}
              onChange={(e) => setPasswordConfirmacion(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
              className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-primary/50"
            />
          </label>

          {errorPassword && (
            <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive sm:col-span-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorPassword}</span>
            </div>
          )}
          {exitoPassword && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 sm:col-span-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{exitoPassword}</span>
            </div>
          )}

          <div className="flex justify-end sm:col-span-3">
            <Boton type="submit" deshabilitado={cambiandoPassword || exitoPassword}>
              {cambiandoPassword ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              Actualizar contrasena
            </Boton>
          </div>
        </form>
      </Tarjeta>

      {/* Modal de confirmacion de vinculo */}
      {vinculoAPrevisualizar && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#071b33]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <h2 className="font-display text-xl font-bold text-foreground">Confirmar vinculacion</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Se va a vincular la cuenta <strong className="text-foreground">{vinculoAPrevisualizar.correo_google}</strong> a tu usuario.
            </p>
            {vinculoAPrevisualizar.coincide_con_usuario === false && (
              <p className="mt-2 text-xs text-destructive">
                El correo no coincide con el de tu usuario. Confirma solo si es intencional.
              </p>
            )}
            <div className="mt-6 flex gap-3">
              <Boton variante="contorno" onClick={() => setVinculoAPrevisualizar(null)} disabled={vinculando} className="flex-1">
                Cancelar
              </Boton>
              <Boton onClick={confirmarVinculo} disabled={vinculando} className="flex-1">
                {vinculando ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Confirmar
              </Boton>
            </div>
          </div>
        </div>
      )}

      {/* Modal de revocacion */}
      {cuentaARevocar && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#071b33]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <h2 className="font-display text-xl font-bold text-foreground">Quitar acceso con Google</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              <strong className="text-foreground">{cuentaARevocar.email_google}</strong> dejará de poder entrar con Google.
            </p>
            {/* Quitar la ultima cuenta de Google deja el acceso solo con
                contrasena. Si el usuario no la recuerda, se queda fuera, asi que
                se avisa antes de confirmar en vez de bloquear la accion. */}
            {(miVinculacion?.cuentas ?? []).length === 1 && (
              <p className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Es tu única cuenta de Google vinculada. Después de quitarla solo
                  podrás entrar con tu correo y contraseña: asegúrate de recordarla.
                </span>
              </p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <Boton variante="contorno" onClick={() => setCuentaARevocar(null)} disabled={revocando}>
                Cancelar
              </Boton>
              <Boton onClick={confirmarRevocar} disabled={revocando} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                {revocando ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Quitar
              </Boton>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Boton variante="contorno" onClick={manejarCierreDeSesion}>
          <LogOut className="h-4 w-4" />
          Cerrar sesion
        </Boton>
      </div>
    </div>
  );
}