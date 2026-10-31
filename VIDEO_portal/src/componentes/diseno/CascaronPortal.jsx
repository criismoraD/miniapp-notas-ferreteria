import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FolderKanban,
  MessageCircle,
  UserCircle2,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  FileEdit,
  Wallet,
  GraduationCap,
  Search,
} from "lucide-react";
import { useAutenticacionPortal } from "@/contexto/ContextoAutenticacionPortal";
import { Marca } from "@/componentes/comunes/Marca";
import { Boton } from "@/componentes/comunes/Boton";
import LimiteDeErrores from "@/componentes/comunes/LimiteDeErrores";
import { BuscadorRapidoPortal } from "@/componentes/comunes/BuscadorRapidoPortal";
import { obtenerEtiquetaDeRol } from "@/lib/utilidades";
import { contarNoLeidos as contarNoLeidosDeCliente } from "@/servicios/servicioExpedientePortal";
import { contarNoLeidosDeMiCartera } from "@/servicios/servicioAsesorPortal";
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
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const [noLeidos, setNoLeidos] = useState(0);
  const [tieneCursos, setTieneCursos] = useState(false);
  const esAsesor = usuario?.rol === "ROLE_ADVISOR";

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

  function manejarCierreDeSesion() {
    cerrarSesion();
    navegar("/ingresar", { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/70">
      {/* Navbar Superior en Azul Corporativo profundo y detalles en Dorado */}
      <header className="sticky top-0 z-40 border-b border-[#D4AF37]/35 bg-gradient-to-r from-[#071739] via-[#0F265C] to-[#0A1B3F] text-white shadow-lg shadow-[#071739]/25 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3 transition-opacity hover:opacity-90" onClick={() => setMenuAbierto(false)}>
            <Marca classNameImagen="h-8 w-8 drop-shadow" classNameTexto="text-white text-base font-bold tracking-tight" />
            <span className="hidden rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-2.5 py-0.5 font-display text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#F3E5AB] sm:inline">
              {esAsesor ? "Portal del Asesor" : "Portal del Cliente"}
            </span>
          </Link>

          <nav className="hidden items-center gap-1.5 md:flex">
            {enlaces.map(({ ruta, etiqueta, icono: Icono, exacto, conNoLeidos }) => (
              <NavLink
                key={ruta}
                to={ruta}
                end={exacto}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all duration-200",
                    isActive
                      ? "border border-[#D4AF37]/50 bg-[#D4AF37]/20 text-[#FCEEB5] shadow-sm font-bold"
                      : "text-slate-200 hover:bg-white/10 hover:text-white",
                  ].join(" ")
                }
              >
                <Icono className="h-[17px] w-[17px]" />
                {etiqueta}
                {conNoLeidos && noLeidos > 0 && (
                  <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-sm">
                    {noLeidos}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Botón Buscador Rápido (Ctrl+K) */}
            <button
              type="button"
              onClick={() => setBuscadorAbierto(true)}
              title="Buscar proyectos o secciones (Ctrl + K)"
              className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-white/10 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-white/15 hover:text-white transition shadow-2xs"
            >
              <Search className="h-3.5 w-3.5 text-[#F3E5AB]" />
              <span className="hidden lg:inline text-[11.5px] font-medium text-slate-200">
                Buscar...
              </span>
              <kbd className="hidden sm:inline-block rounded bg-black/30 px-1.5 py-0.5 text-[9.5px] font-mono text-[#F3E5AB] border border-white/15">
                Ctrl K
              </kbd>
            </button>

            <div className="hidden items-center gap-2.5 rounded-full border border-[#D4AF37]/35 bg-white/10 py-1 pl-1 pr-4 shadow-inner backdrop-blur-sm sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#EAB308] to-[#D4AF37] font-display text-xs font-black text-[#071b33] shadow-sm ring-1 ring-white/40">
                {usuario?.email?.charAt(0).toUpperCase() ?? "?"}
              </span>
              <div className="leading-tight">
                <p className="max-w-[180px] truncate text-xs font-semibold text-white">
                  {usuario?.email}
                </p>
                <p className="text-[10.5px] font-medium text-[#F3E5AB]">
                  {obtenerEtiquetaDeRol(usuario?.rol)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={manejarCierreDeSesion}
              className="hidden items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-all hover:bg-rose-500/20 hover:border-rose-400/40 hover:text-white sm:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>

            <button
              type="button"
              onClick={() => setMenuAbierto((abierto) => !abierto)}
              className="rounded-lg border border-white/20 p-2 text-slate-200 hover:bg-white/10 hover:text-white md:hidden"
              aria-label={menuAbierto ? "Cerrar menu" : "Abrir menu"}
              aria-expanded={menuAbierto}
            >
              {menuAbierto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuAbierto && (
          <nav className="border-t border-[#D4AF37]/30 bg-[#0B1E48] px-4 py-3 md:hidden">
            <ul className="flex flex-col gap-1.5">
              {enlaces.map(({ ruta, etiqueta, icono: Icono, exacto, conNoLeidos }) => (
                <li key={ruta}>
                  <NavLink
                    to={ruta}
                    end={exacto}
                    onClick={() => setMenuAbierto(false)}
                    className={({ isActive }) =>
                      [
                        "flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors",
                        isActive
                          ? "border border-[#D4AF37]/50 bg-[#D4AF37]/20 text-[#FCEEB5] font-bold"
                          : "text-slate-200 hover:bg-white/10 hover:text-white",
                      ].join(" ")
                    }
                  >
                    <Icono className="h-[17px] w-[17px]" />
                    {etiqueta}
                    {conNoLeidos && noLeidos > 0 && (
                      <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                        {noLeidos}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
              <li className="pt-2">
                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 py-2 text-sm font-semibold text-slate-200 hover:bg-rose-500/20 hover:text-white"
                  onClick={manejarCierreDeSesion}
                >
                  <LogOut className="h-4 w-4" />
                  Cerrar sesion
                </button>
              </li>
            </ul>
          </nav>
        )}
      </header>

      <main className="mx-auto flex w-full max-w-6xl min-h-0 flex-1 flex-col px-4 py-8 sm:px-6">
        {/* La clave por ruta reinicia el limite al navegar: si una pantalla
            falla, cambiar de seccion debe volver a intentarlo desde cero. */}
        <LimiteDeErrores key={ubicacion.pathname}>
          <Outlet />
        </LimiteDeErrores>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6">
          <span className="font-semibold text-slate-600">GROUP CEA &middot; Chiclayo, Peru</span>
          <span className="flex items-center gap-1.5 font-medium">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2} />
            Portal v{VERSION_PORTAL} &middot; Seguridad y Privacidad Garantizada
          </span>
        </div>
      </footer>

      {/* Buscador Rápido (Command Palette Ctrl+K) */}
      <BuscadorRapidoPortal
        abierto={buscadorAbierto}
        alCerrar={() => setBuscadorAbierto(false)}
        tieneCursos={tieneCursos}
      />
    </div>
  );
}
