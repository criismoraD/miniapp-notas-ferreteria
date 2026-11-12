import { NavLink } from "react-router-dom";

/**
 * Barra de navegación inferior para móvil (estilo app nativa).
 *
 * Solo se muestra por debajo del breakpoint `md` (celular). En escritorio
 * manda la barra superior. Usa los mismos enlaces que el menú de escritorio,
 * con icono + etiqueta y un indicador ámbar cuando la pestaña está activa.
 */
const ETIQUETA_CORTA = {
  "/expediente": "Expediente",
  "/pagos": "Pagos",
  "/mensajes": "Mensajes",
  "/cursos": "Cursos",
  "/cuenta": "Cuenta",
  "/asesor": "Proyectos",
  "/asesor/mensajes": "Mensajes",
};

export function BarraInferiorMovil({ enlaces, noLeidos }) {
  if (!enlaces.length) return null;

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#D4AF37]/30 bg-[#071739]/95 shadow-[0_-6px_24px_rgba(7,23,57,0.45)] backdrop-blur-md md:hidden"
    >
      <div
        className="grid"
        style={{ gridTemplateColumns: `repeat(${Math.min(enlaces.length, 5)}, minmax(0,1fr))` }}
      >
        {enlaces.slice(0, 5).map(({ ruta, etiqueta, icono: Icono, exacto, conNoLeidos }) => {
          const texto = ETIQUETA_CORTA[ruta] ?? etiqueta;
          return (
            <NavLink key={ruta} to={ruta} end={exacto}>
              {({ isActive }) => (
                <span
                  className={[
                    "relative flex flex-col items-center justify-center gap-0.5 py-2.5 transition-colors",
                    isActive ? "text-[#F3E5AB]" : "text-slate-400 hover:text-slate-200",
                  ].join(" ")}
                >
                  <span
                    className={`relative flex h-9 w-14 items-center justify-center rounded-2xl transition-colors ${
                      isActive ? "bg-[#D4AF37]/20 text-[#FCEEB5]" : ""
                    }`}
                  >
                    <Icono className="h-[22px] w-[22px]" strokeWidth={isActive ? 2 : 1.75} />
                    {conNoLeidos && noLeidos > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white shadow-sm">
                        {noLeidos > 99 ? "99+" : noLeidos}
                      </span>
                    )}
                  </span>
                  <span className="text-[10px] font-semibold leading-none">{texto}</span>
                </span>
              )}
            </NavLink>
          );
        })}
      </div>
      {/* Respeto por el gesto de navegación del sistema (Android / iPhone) */}
      <div className="h-[env(safe-area-inset-bottom)] bg-[#071739]" />
    </nav>
  );
}
