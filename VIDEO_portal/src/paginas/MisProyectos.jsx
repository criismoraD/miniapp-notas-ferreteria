import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  FolderOpen,
  Loader2,
  MessageCircle,
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { listarMisProyectos } from "@/servicios/servicioAsesorPortal";
import { Tarjeta } from "@/componentes/comunes/Tarjeta";

const ESTILOS_SEMAFORO = {
  rojo: "bg-rose-50 text-rose-700 border-rose-200/80 shadow-xs",
  ambar: "bg-amber-50 text-amber-800 border-amber-300/80 shadow-xs",
  verde: "bg-emerald-50 text-emerald-800 border-emerald-300/80 shadow-xs",
  azul: "bg-blue-50 text-[#0F265C] border-blue-200 shadow-xs",
  gris: "bg-slate-100 text-slate-700 border-slate-200 shadow-xs",
};

function obtenerPrimerNombre(nombre) {
  if (!nombre) return "Tesista";
  return nombre.trim().split(" ")[0];
}

function sanitizarTituloTesis(titulo, nombreCompleto) {
  if (!titulo) return "Proyecto de tesis";
  if (nombreCompleto) {
    const primer = obtenerPrimerNombre(nombreCompleto);
    return titulo.split(nombreCompleto).join(primer);
  }
  return titulo;
}

export default function MisProyectos() {
  const [proyectos, setProyectos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroRapido, setFiltroRapido] = useState("TODOS");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let vigente = true;
    listarMisProyectos()
      .then((datos) => {
        if (vigente) setProyectos(datos);
      })
      .catch((errorDeCarga) => {
        if (vigente) setError(errorDeCarga.message);
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  const { conteoNoLeidos, conteoPorVencer, conteoAlerta } = useMemo(() => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    let noLeidos = 0;
    let porVencer = 0;
    let alerta = 0;

    for (const p of proyectos) {
      if ((p.mensajes_no_leidos ?? 0) > 0) noLeidos += 1;
      if (p.semaforo?.color === "rojo" || p.semaforo?.color === "ambar") alerta += 1;
      if (p.fecha_limite) {
        const fin = new Date(p.fecha_limite);
        fin.setHours(0, 0, 0, 0);
        const dias = Math.round((fin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
        if (dias <= 15) porVencer += 1;
      }
    }
    return { conteoNoLeidos: noLeidos, conteoPorVencer: porVencer, conteoAlerta: alerta };
  }, [proyectos]);

  const texto = busqueda.trim().toLowerCase();
  const filtrados = useMemo(() => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    return proyectos.filter((p) => {
      if (texto) {
        const coincide =
          (p.cliente_nombre ?? "").toLowerCase().includes(texto) ||
          (p.tema_tesis ?? "").toLowerCase().includes(texto) ||
          (p.codigo_expediente ?? "").toLowerCase().includes(texto);
        if (!coincide) return false;
      }

      if (filtroRapido === "NO_LEIDOS") {
        return (p.mensajes_no_leidos ?? 0) > 0;
      }
      if (filtroRapido === "POR_VENCER") {
        if (!p.fecha_limite) return false;
        const fin = new Date(p.fecha_limite);
        fin.setHours(0, 0, 0, 0);
        const dias = Math.round((fin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
        return dias <= 15;
      }
      if (filtroRapido === "ALERTA") {
        return p.semaforo?.color === "rojo" || p.semaforo?.color === "ambar";
      }

      return true;
    });
  }, [proyectos, texto, filtroRapido]);

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-sm text-slate-500">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-lg border border-[#D4AF37]/30">
          <Loader2 className="h-6 w-6 animate-spin text-[#0F265C]" />
        </div>
        <span className="font-semibold text-slate-700">Cargando tu cartera académica...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Tarjeta className="border-l-4 border-l-rose-500 p-6 shadow-md">
        <div className="flex items-start gap-3.5">
          <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              No pudimos cargar tus proyectos asignados
            </h2>
            <p className="mt-1 text-sm text-slate-600">{error}</p>
          </div>
        </div>
      </Tarjeta>
    );
  }

  return (
    <div className="space-y-6">
      {/* --- HERO HEADER ASESOR (AZUL CORPORATIVO Y DORADO) --- */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#071739] via-[#0F265C] to-[#1E3A8A] p-6 sm:p-8 text-white shadow-xl shadow-blue-950/20 border border-[#D4AF37]/30">
        <div className="absolute -right-8 -top-8 h-44 w-44 rounded-full bg-[#D4AF37]/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-xs font-bold text-[#F3E5AB]">
              <Sparkles className="h-3.5 w-3.5 text-[#EAB308]" />
              <span>Panel de Asesoría Académica</span>
              <span>&middot;</span>
              <span>{proyectos.length} tesista(s) asignado(s)</span>
            </div>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black tracking-tight text-white">
              Mis Proyectos Asignados
            </h1>
            <p className="mt-1 text-sm text-slate-200 max-w-xl">
              Supervisión de avances, revisión de entregables y comunicación en tiempo real con tus asesorados.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-white/10 border border-[#D4AF37]/30 px-3.5 py-2 text-xs font-semibold text-[#F3E5AB] backdrop-blur-sm">
            <ShieldCheck className="h-4 w-4 text-[#EAB308]" />
            <span>Privacidad garantizada (solo nombres visibles)</span>
          </div>
        </div>
      </div>

      {/* --- BARRA DE BUSQUEDA Y FILTROS RAPIDOS --- */}
      {proyectos.length > 0 && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por cliente, tema o código de expediente..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm font-medium text-slate-800 shadow-xs placeholder:text-slate-400 focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => setFiltroRapido("TODOS")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                filtroRapido === "TODOS"
                  ? "bg-[#0F265C] text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span>Todos</span>
              <span className="rounded-full bg-black/10 px-1.5 py-0.2 text-[10.5px]">
                {proyectos.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFiltroRapido("NO_LEIDOS")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                filtroRapido === "NO_LEIDOS"
                  ? "bg-rose-600 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5 text-rose-500" />
              <span>Con mensajes sin leer</span>
              {conteoNoLeidos > 0 && (
                <span className="rounded-full bg-rose-500 text-white px-1.5 py-0.2 text-[10.5px]">
                  {conteoNoLeidos}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setFiltroRapido("POR_VENCER")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                filtroRapido === "POR_VENCER"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Clock className="h-3.5 w-3.5 text-amber-500" />
              <span>Por vencer (&le; 15 días)</span>
              {conteoPorVencer > 0 && (
                <span className="rounded-full bg-amber-500 text-white px-1.5 py-0.2 text-[10.5px]">
                  {conteoPorVencer}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setFiltroRapido("ALERTA")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                filtroRapido === "ALERTA"
                  ? "bg-rose-700 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
              <span>En alerta</span>
              {conteoAlerta > 0 && (
                <span className="rounded-full bg-rose-100 text-rose-800 px-1.5 py-0.2 text-[10.5px]">
                  {conteoAlerta}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* --- LISTADO O ESTADO VACIO --- */}
      {filtrados.length === 0 ? (
        <Tarjeta className="border-t-4 border-t-[#D4AF37] p-10 text-center shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0F265C] border border-[#D4AF37]/30 shadow-sm">
            <FolderOpen className="h-7 w-7 text-[#0F265C]" strokeWidth={1.5} />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
            {proyectos.length === 0 ? "Sin proyectos por ahora" : "Sin coincidencias"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {proyectos.length === 0
              ? "Cuando la coordinación académica te vincule a un nuevo cliente, aparecerá en este panel con su expediente y chat."
              : "No encontramos proyectos con ese término de búsqueda. Prueba con otro nombre o código."}
          </p>
        </Tarjeta>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {filtrados.map((proyecto) => {
            const estilo =
              ESTILOS_SEMAFORO[proyecto.semaforo?.color] ?? ESTILOS_SEMAFORO.gris;
            const avance = Math.max(0, Math.min(100, proyecto.porcentaje_avance ?? 0));
            return (
              <li key={proyecto.proyecto_id}>
                <Link
                  to={`/asesor/${proyecto.proyecto_id}`}
                  className="group block h-full transition-all duration-200 hover:-translate-y-1"
                >
                  <Tarjeta className="flex h-full flex-col justify-between gap-4 p-5 sm:p-6 border-t-4 border-t-[#D4AF37] shadow-md transition-all group-hover:border-t-[#EAB308] group-hover:shadow-xl">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-base font-bold text-[#0F265C] truncate group-hover:text-[#1E3A8A]">
                            {obtenerPrimerNombre(proyecto.cliente_nombre)}
                          </p>
                          <span className="inline-block mt-0.5 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                            {proyecto.codigo_expediente}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {proyecto.mensajes_no_leidos > 0 && (
                            <span
                              className="flex items-center gap-1 rounded-full bg-rose-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs animate-pulse"
                              title="Mensajes sin responder"
                            >
                              <MessageCircle className="h-3 w-3" />
                              {proyecto.mensajes_no_leidos}
                            </span>
                          )}
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${estilo}`}
                          >
                            {proyecto.semaforo?.etiqueta ?? proyecto.estado}
                          </span>
                        </div>
                      </div>

                      <p className="line-clamp-2 text-[13px] text-slate-600 font-medium leading-relaxed">
                        {sanitizarTituloTesis(proyecto.titulo_tesis || proyecto.tema_tesis, proyecto.cliente_nombre)}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <div className="flex items-baseline justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Avance de la investigación
                        </span>
                        <span className="font-display text-sm font-black text-[#0F265C]">
                          {avance}<span className="text-[#D4AF37]">%</span>
                        </span>
                      </div>
                      <div
                        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 p-0.5 border border-slate-200/80 shadow-inner"
                        role="progressbar"
                        aria-valuenow={avance}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Avance de ${proyecto.cliente_nombre}`}
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#0F265C] via-[#1E3A8A] to-[#D4AF37] transition-all"
                          style={{ width: `${avance}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-end pt-1">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F265C] group-hover:text-[#D4AF37] transition-colors">
                          Gestionar expediente <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Tarjeta>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
