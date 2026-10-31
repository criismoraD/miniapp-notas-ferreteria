import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  X,
  FolderKanban,
  MessageCircle,
  Wallet,
  UserCircle2,
  GraduationCap,
  FileText,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { useAutenticacionPortal } from "@/contexto/ContextoAutenticacionPortal";
import { listarMisProyectos } from "@/servicios/servicioAsesorPortal";

/**
 * Buscador Rápido (Command Palette) accesible globalmente con Ctrl + K / Cmd + K.
 * Permite al asesor saltar instantáneamente a cualquier proyecto de su cartera o al cliente a cualquier sección.
 */
export function BuscadorRapidoPortal({ abierto, alCerrar, tieneCursos = false }) {
  const { usuario } = useAutenticacionPortal();
  const esAsesor = usuario?.rol === "ROLE_ADVISOR";
  const navegar = useNavigate();

  const [termino, setTermino] = useState("");
  const [proyectos, setProyectos] = useState([]);
  const [cargandoProyectos, setCargandoProyectos] = useState(false);
  const entradaRef = useRef(null);

  // Cargar proyectos de la cartera si es asesor al abrirse por primera vez
  useEffect(() => {
    if (abierto && esAsesor && proyectos.length === 0) {
      setCargandoProyectos(true);
      listarMisProyectos()
        .then((datos) => setProyectos(Array.isArray(datos) ? datos : []))
        .catch(() => setProyectos([]))
        .finally(() => setCargandoProyectos(false));
    }
  }, [abierto, esAsesor, proyectos.length]);

  // Enfocar input al abrir
  useEffect(() => {
    if (abierto) {
      setTermino("");
      setTimeout(() => entradaRef.current?.focus(), 50);
    }
  }, [abierto]);

  // Cerrar con Escape
  useEffect(() => {
    function manejarTecla(evento) {
      if (evento.key === "Escape" && abierto) {
        alCerrar();
      }
    }
    window.addEventListener("keydown", manejarTecla);
    return () => window.removeEventListener("keydown", manejarTecla);
  }, [abierto, alCerrar]);

  // Opciones de navegación base
  const enlacesNavegacion = useMemo(() => {
    if (esAsesor) {
      return [
        {
          id: "asesor-proyectos",
          titulo: "Mis Proyectos",
          descripcion: "Ver lista completa de cartera de tesis",
          ruta: "/asesor",
          icono: FolderKanban,
        },
        {
          id: "asesor-mensajes",
          titulo: "Mensajes con Alumnos",
          descripcion: "Bandeja general de conversaciones",
          ruta: "/asesor/mensajes",
          icono: MessageCircle,
        },
        {
          id: "asesor-cuenta",
          titulo: "Mi Cuenta",
          descripcion: "Configuración de perfil y disponibilidad",
          ruta: "/cuenta",
          icono: UserCircle2,
        },
      ];
    }
    const clienteLinks = [
      {
        id: "cli-expediente",
        titulo: "Mi Expediente",
        descripcion: "Ficha, hitos de avance y fechas clave",
        ruta: "/expediente",
        icono: FolderKanban,
      },
      {
        id: "cli-visor",
        titulo: "Ver Avance de Tesis",
        descripcion: "Abrir el visor de lectura A4 y observaciones",
        ruta: "/expediente#visor",
        icono: FileText,
      },
      {
        id: "cli-mensajes",
        titulo: "Mensajes con mi asesor",
        descripcion: "Chat directo, notas de voz y adjuntos",
        ruta: "/mensajes",
        icono: MessageCircle,
      },
      {
        id: "cli-pagos",
        titulo: "Mis Pagos",
        descripcion: "Estado de cuotas y comprobantes",
        ruta: "/pagos",
        icono: Wallet,
      },
      {
        id: "cli-cuenta",
        titulo: "Mi Cuenta",
        descripcion: "Datos de contacto y seguridad",
        ruta: "/cuenta",
        icono: UserCircle2,
      },
    ];
    if (tieneCursos) {
      clienteLinks.push({
        id: "cli-cursos",
        titulo: "Mis Cursos",
        descripcion: "Aula virtual y materiales de estudio",
        ruta: "/cursos",
        icono: GraduationCap,
      });
    }
    return clienteLinks;
  }, [esAsesor, tieneCursos]);

  // Filtrado de proyectos si es asesor
  const proyectosFiltrados = useMemo(() => {
    if (!esAsesor || !termino.trim()) return [];
    const t = termino.toLowerCase();
    return proyectos.filter((p) => {
      const cliente = (p.cliente_nombre || p.nombre_cliente || "").toLowerCase();
      const titulo = (p.titulo || p.tema || "").toLowerCase();
      const codigo = (p.codigo || "").toLowerCase();
      const univ = (p.universidad || "").toLowerCase();
      const carrera = (p.carrera || "").toLowerCase();
      return (
        cliente.includes(t) ||
        titulo.includes(t) ||
        codigo.includes(t) ||
        univ.includes(t) ||
        carrera.includes(t)
      );
    }).slice(0, 8);
  }, [esAsesor, termino, proyectos]);

  // Filtrado de navegación
  const enlacesFiltrados = useMemo(() => {
    if (!termino.trim()) return enlacesNavegacion;
    const t = termino.toLowerCase();
    return enlacesNavegacion.filter(
      (e) => e.titulo.toLowerCase().includes(t) || e.descripcion.toLowerCase().includes(t)
    );
  }, [enlacesNavegacion, termino]);

  function irA(ruta) {
    alCerrar();
    navegar(ruta);
  }

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#071739]/65 p-4 pt-16 sm:pt-24 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={alCerrar}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-white shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input de búsqueda */}
        <div className="relative flex items-center border-b border-slate-200 px-4 py-3">
          <Search className="h-5 w-5 text-slate-400 shrink-0 mr-3" />
          <input
            ref={entradaRef}
            type="text"
            value={termino}
            onChange={(e) => setTermino(e.target.value)}
            placeholder={
              esAsesor
                ? "Buscar tesista, universidad, tema o ir a sección..."
                : "Buscar sección, pagos, visor o mensajes..."
            }
            className="flex-1 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 outline-none"
          />
          {termino ? (
            <button
              type="button"
              onClick={() => setTermino("")}
              className="p-1 text-slate-400 hover:text-slate-600 rounded"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-500">
              ESC
            </kbd>
          )}
        </div>

        {/* Resultados */}
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {/* Proyectos encontrados (si es asesor) */}
          {esAsesor && proyectosFiltrados.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Proyectos de mi cartera ({proyectosFiltrados.length})
              </p>
              <div className="space-y-1 mt-1">
                {proyectosFiltrados.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => irA(`/asesor/proyectos/${p.id}`)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-100 group"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-800 group-hover:text-[#0F265C]">
                        {p.cliente_nombre || p.nombre_cliente || "Tesista"}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {p.titulo || p.tema || "Proyecto de tesis"}
                        {p.universidad ? ` · ${p.universidad}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-[#0F265C]">
                      <span className="text-[10px] font-semibold">Ver</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Navegación rápida */}
          {enlacesFiltrados.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Secciones del Portal
              </p>
              <div className="space-y-1 mt-1">
                {enlacesFiltrados.map((item) => {
                  const Icono = item.icono;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => irA(item.ruta)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-100 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F265C] group-hover:bg-[#0F265C] group-hover:text-white transition">
                          <Icono className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-800">
                            {item.titulo}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {item.descripcion}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-slate-700 transition" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {termino.trim() && enlacesFiltrados.length === 0 && proyectosFiltrados.length === 0 && (
            <p className="py-8 text-center text-xs text-slate-400">
              No se encontraron coincidencias para &ldquo;{termino}&rdquo;.
            </p>
          )}
        </div>

        {/* Pie del modal */}
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2 flex items-center justify-between text-[11px] text-slate-400">
          <span>Presiona <kbd className="font-mono bg-white border border-slate-200 px-1 py-0.5 rounded">Enter</kbd> para abrir</span>
          <span>Navegación inteligente CEA GROUP</span>
        </div>
      </div>
    </div>
  );
}
