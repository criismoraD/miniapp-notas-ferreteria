import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FolderKanban,
  MessageCircle,
  UserCircle2,
  LogOut,
  ShieldCheck,
  Wallet,
  GraduationCap,
  Search,
} from "lucide-react";
import { useAutenticacionPortal } from "@/contexto/ContextoAutenticacionPortal";
import { Marca } from "@/componentes/comunes/Marca";
import LimiteDeErrores from "@/componentes/comunes/LimiteDeErrores";
import { BuscadorRapidoPortal } from "@/componentes/comunes/BuscadorRapidoPortal";
import { BarraInferiorMovil } from "@/componentes/diseno/BarraInferiorMovil";
import { obtenerEtiquetaDeRol } from "@/lib/utilidades";
import { contarNoLeidos as contarNoLeidosDeCliente } from "@/servicios/servicioExpedientePortal";
import { contarNoLeidosDeMiCartera } from "@/servicios/servicioAsesorPortal";
import { sincronizarPushSilencioso } from "@/lib/gestorPushPortal";
import { registrarDispositivoFcm } from "@/lib/gestorFcmPortal";
import { AvisoNotificaciones } from "@/componentes/notificaciones/AvisoNotificaciones";
import { AvisoActualizacion } from "@/componentes/notificaciones/AvisoActualizacion";
import { VERSION_PORTAL } from "@/version";

/** Enlaces visibles del portal para el cliente. */
const ENLACES_CLIENTE = [
  { ruta: "/expediente", etiqueta: "Mi Expediente", icono: FolderKanban, exacto: true },
  { ruta: "/pagos", etiqueta: "Mis Pagos", icono: Wallet, exacto: true },
  { ruta: "/mensajes", etiqueta: "Mensajes", icono: MessageCircle, exacto: true, conNoLeidos: true },
  { ruta: "/cuenta", etiqueta: "Mi Cuenta", icono: UserCircle2, exacto: false },
];

/** Enlaces visibles del portal para el asesor. */
const ENLACES_ASESOR = [
  { ruta: "/asesor", etiqueta: "Mis Proyectos", icono: FolderKanban, exacto: true, conNoLeidos: true },
  { ruta: "/asesor/mensajes", etiqueta: "Mensajes", icono: MessageCircle, exacto: true, conNoLeidos: true },
  { ruta: "/cuenta", etiqueta: "Mi Cuenta", icono: UserCircle2, exacto: false },
];

const SEGUNDOS_ENTRE_LECTURAS = 60_000;

export default function CascaronPortal() {
  const { usuario, cerrarSesion } = useAutenticacionPortal();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const [noLeidos, setNoLeidos] = useState(0);
  const [tieneCursos, setTieneCursos] = useState(false);
  const [mostrarModalSalir, setMostrarModalSalir] = useState(false);
  const esAsesor = usuario?.rol === "ROLE_ADVISOR";
  const esRutaMensajes =
    ubicacion.pathname === "/mensajes" || ubicacion.pathname.startsWith("/asesor/mensajes");

  // Atajo global Ctrl + K / Cmd + K para abrir el buscador rápido
  useEffect(() => {
    function manejarAtajo(evento) {
      if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "k") {
        evento.preventDefault();
        setBuscadorAbierto((prev) => !prev);
      }
    }
    window.addEventListener("keydown", manejarAtajo);
    return () => window.removeEventListener("keydown", manejarAtajo);
  }, []);

  useEffect(() => {
    if (esAsesor) return;
    let cancelado = false;
    (async () => {
      try {
        const { verificarAccesoCursos } = await import("../../servicios/servicioCursosPortal");
        const { tiene_acceso } = await verificarAccesoCursos();
        if (!cancelado) setTieneCursos(Boolean(tiene_acceso));
      } catch {
        if (!cancelado) setTieneCursos(false);
      }
    })();
    return () => {
      cancelado = true;
    };
  }, [esAsesor]);

  const enlacesBase = esAsesor ? ENLACES_ASESOR : ENLACES_CLIENTE;
  const enlaces = tieneCursos && !esAsesor
    ? [...enlacesBase, { ruta: "/cursos", etiqueta: "Cursos", icono: GraduationCap, exacto: true }]
    : enlacesBase;

  const refrescarNoLeidos = useCallback(async () => {
    const total = esAsesor
      ? await contarNoLeidosDeMiCartera()
      : await contarNoLeidosDeCliente();
    setNoLeidos(total);
  }, [esAsesor]);

  useEffect(() => {
    refrescarNoLeidos();
    const temporizador = setInterval(refrescarNoLeidos, SEGUNDOS_ENTRE_LECTURAS);
    return () => clearInterval(temporizador);
  }, [refrescarNoLeidos]);

  // Autocuración de las notificaciones push: si este dispositivo ya tenía el
  // permiso concedido, re-registra la suscripción en el servidor en silencio
  // (por si el token rotó o se limpió el navegador). Si no hay permiso, no
  // hace nada: el aviso visible lo pinta <AvisoNotificaciones/>.
  // En la APK nativa, el token FCM se registra igual de silencioso.
  useEffect(() => {
    sincronizarPushSilencioso();
    registrarDispositivoFcm();
  }, []);

  function solicitarCierreDeSesion() {
    setMostrarModalSalir(true);
  }

  function confirmarCierreDeSesion() {
    setMostrarModalSalir(false);
    cerrarSesion();
    navegar("/ingresar", { replace: true });
  }

  return (
    <div
      className={`flex flex-col bg-slate-50/70 ${
        esRutaMensajes ? "h-[100dvh] overflow-hidden" : "min-h-screen"
      }`}
    >
      {/* Navbar Superior en Azul Corporativo profundo y detalles en Dorado */}
      <header className="sticky top-0 z-40 border-b border-[#D4AF37]/35 bg-gradient-to-r from-[#071739] via-[#0F265C] to-[#0A1B3F] text-white shadow-lg shadow-[#071739]/25 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3 transition-opacity hover:opacity-90">
            <Marca classNameImagen="h-8 w-8 drop-shadow" classNameTexto="text-white text-base font-bold tracking-tight" />
            {esAsesor && (
              <span className="hidden rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.16em] text-[#F3E5AB] sm:inline">
                Portal del Asesor
              </span>
            )}
          </Link>

          <nav className="hidden items-center gap-1.5 md:flex">
            {enlaces.map(({ ruta, etiqueta, icono: Icono, exacto, conNoLeidos }) => (
              <NavLink
                key={ruta}
                to={ruta}
                end={exacto}
                className={({ isActive }) =>
                  [
                    "relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13.5px] font-medium transition-all duration-150",
                    isActive
                      ? "bg-white/15 text-white font-semibold shadow-xs ring-1 ring-white/15"
                      : "text-slate-300 hover:bg-white/8 hover:text-white",
                  ].join(" ")
                }
              >
                <Icono className="h-[17px] w-[17px]" />
                {etiqueta}
                {conNoLeidos && noLeidos > 0 && (
                  <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-xs">
                    {noLeidos}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Botón Buscador Rápido — solo para asesores */}
            {esAsesor && (
              <button
                type="button"
                onClick={() => setBuscadorAbierto(true)}
                title="Buscar proyectos o secciones (Atajo: Ctrl + K)"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:border-white/20 hover:bg-white/10 hover:text-white transition shadow-2xs"
              >
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <span className="hidden sm:inline text-[12px] font-medium text-slate-300">
                  Buscar...
                </span>
              </button>
            )}

            {/* Perfil de Usuario compacto y elegante */}
            <div
              className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/5 py-1 pl-1.5 pr-3 transition sm:flex hover:border-white/20 hover:bg-white/10"
              title={`Sesión iniciada: ${usuario?.email || ""}`}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#EAB308] to-[#D4AF37] font-display text-xs font-black text-[#071b33] shadow-xs">
                {usuario?.email?.charAt(0).toUpperCase() ?? "?"}
              </span>
              <div className="leading-tight text-left">
                <p className="max-w-[140px] truncate text-[12px] font-semibold text-white">
                  {usuario?.nombre_completo || usuario?.email?.split("@")[0] || "Usuario"}
                </p>
                <p className="text-[10px] font-medium text-[#F3E5AB]">
                  {obtenerEtiquetaDeRol(usuario?.rol)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={solicitarCierreDeSesion}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-all hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200 sm:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Salir</span>
            </button>

          </div>
        </div>
      </header>

      <main
        className={`mx-auto flex w-full min-h-0 flex-1 flex-col px-4 sm:px-6 ${
          esRutaMensajes
            ? "max-w-7xl py-3 overflow-y-auto"
            : "max-w-6xl py-8 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-8"
        }`}
      >
        {!esRutaMensajes && <AvisoActualizacion />}
        {!esRutaMensajes && <AvisoNotificaciones />}
        {/* En la ruta de mensajes el contenido puede sobrar en pantallas muy
            bajas (portatil pequeno): se permite el desplazamiento vertical
            como red de seguridad para que la caja de texto siempre sea
            alcanzable con scroll. */}
        <LimiteDeErrores key={ubicacion.pathname}>
          <Outlet />
        </LimiteDeErrores>
      </main>

      {!esRutaMensajes && (
        <footer className="hidden border-t border-slate-200/80 bg-white/80 backdrop-blur-sm md:block">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6">
            <span className="font-semibold text-slate-600">GROUP CEA &middot; Chiclayo, Peru</span>
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2} />
              Portal v{VERSION_PORTAL} &middot; Seguridad y Privacidad Garantizada
            </span>
          </div>
        </footer>
      )}

      {/* En móvil la navegación principal vive en la barra inferior (estilo app). */}
      {!esRutaMensajes && <BarraInferiorMovil enlaces={enlaces} noLeidos={noLeidos} />}

      {/* Buscador Rápido (Command Palette Ctrl+K) — solo asesores */}
      {esAsesor && (
        <BuscadorRapidoPortal
          abierto={buscadorAbierto}
          alCerrar={() => setBuscadorAbierto(false)}
          tieneCursos={tieneCursos}
        />
      )}

      {/* Modal de Confirmación de Cierre de Sesión */}
      {mostrarModalSalir && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/60 p-4 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          onClick={() => setMostrarModalSalir(false)}
        >
          <div
            className="w-full max-w-sm overflow-hidden rounded-2xl bg-white p-6 shadow-2xl border border-slate-200/90 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3.5 mb-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 border border-amber-200 text-amber-600 shadow-2xs">
                <LogOut className="h-5 w-5 text-amber-600" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                  ¿Cerrar sesión?
                </h3>
                <p className="truncate text-xs text-slate-500">
                  {usuario?.email || "Usuario"}
                </p>
              </div>
            </div>

            <p className="text-[13px] text-slate-600 leading-relaxed mb-5">
              ¿Estás seguro de que deseas salir del portal? Tendrás que volver a ingresar tus credenciales para acceder.
            </p>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setMostrarModalSalir(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarCierreDeSesion}
                className="rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:from-rose-700 hover:to-rose-800 transition"
              >
                Sí, cerrar sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
