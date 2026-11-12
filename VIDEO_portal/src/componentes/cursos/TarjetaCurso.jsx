import { Clock, GraduationCap, Lock, Users } from "lucide-react";

const AZUL = "#003B7A";
const DORADO = "#D4AF37";

const INICIALES_POR_CATEGORIA = {
  "Programación": ["</>", AZUL],
  "Datos y análisis": ["∑", AZUL],
  "Diseño": ["◈", "#4C2A8C"],
  "Gestión": ["▤", AZUL],
  "Negocios": ["％", "#0B6E4F"],
  "Comunicación": ["✎", "#8A3324"],
  "Salud": ["＋", "#0B6E4F"],
  "Educación": ["✎", "#4C2A8C"],
  "Ingeniería": ["⚙", AZUL],
  "Agroindustria y ambiente": ["❦", "#0B6E4F"],
  "Gastronomía y turismo": ["♨", "#8A3324"],
  "Seguridad y prevención": ["⛨", "#8A3324"],
  "Servicios": ["◎", AZUL],
  "Ciencias": ["✦", "#4C2A8C"],
};

function distintivoDe(curso) {
  const par = INICIALES_POR_CATEGORIA[curso.categoria] || ["▣", AZUL];
  return par;
}

function Distintivo({ curso, tamino = "medio" }) {
  const [simbolo, color] = distintivoDe(curso);
  const clases =
    tamino === "lista"
      ? "h-9 w-9 rounded-lg text-base"
      : "h-14 w-14 rounded-xl text-2xl";
  return (
    <div
      className={`flex shrink-0 items-center justify-center font-display font-bold text-white ${clases}`}
      style={{ background: `linear-gradient(140deg, ${color} 0%, ${AZUL} 100%)` }}
      aria-hidden="true"
    >
      {simbolo}
    </div>
  );
}

function EtiquetaConvenio({ curso }) {
  if (!curso.universidad_convenio) return null;
  return (
    <span
      className="rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide"
      style={{ background: "rgba(212,175,55,0.14)", color: "#8A6A15" }}
    >
      Convenio {curso.universidad_convenio}
    </span>
  );
}

function EstadoBloqueo() {
  return (
    <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-slate-500">
      <Lock className="h-3.5 w-3.5" />
      Acceso cerrado
    </span>
  );
}

export default function TarjetaCurso({ curso, vista, bloqueado, onAbrir }) {
  const nombre = curso.nombre;
  const resumen = curso.descripcion_breve || curso.descripcion || "";

  if (vista === "lista") {
    return (
      <button
        type="button"
        onClick={() => onAbrir(curso)}
        className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left transition hover:border-[#003B7A]/35 hover:bg-slate-50/70"
      >
        <Distintivo curso={curso} tamino="lista" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-[14.5px] font-bold text-slate-900 group-hover:text-[#003B7A]">
            {nombre}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11.5px] text-slate-500">
            <span className="font-semibold uppercase tracking-wide">{curso.categoria || "Curso"}</span>
            {curso.duracion_horas ? (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> {curso.duracion_horas} h
              </span>
            ) : null}
            <span>Virtual</span>
            {curso.universidad_convenio ? <EtiquetaConvenio curso={curso} /> : null}
          </span>
        </span>
        {bloqueado ? <EstadoBloqueo /> : null}
      </button>
    );
  }

  if (vista === "detalles") {
    return (
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-start gap-4 border-b border-slate-100 p-5">
          <Distintivo curso={curso} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-400">
              {curso.codigo}
              {curso.categoria ? ` · ${curso.categoria}` : ""}
            </p>
            <h3 className="mt-1 font-display text-lg font-extrabold leading-snug text-slate-900">
              {nombre}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11.5px] text-slate-500">
              <span className="rounded-full bg-[#003B7A]/8 px-2 py-0.5 font-semibold text-[#003B7A]">
                Virtual
              </span>
              {curso.duracion_horas ? (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {curso.duracion_horas} horas
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1">
                <GraduationCap className="h-3.5 w-3.5" /> 5 módulos · 15 lecciones
              </span>
              <EtiquetaConvenio curso={curso} />
            </div>
          </div>
        </div>
        <div className="space-y-3 p-5">
          {resumen ? <p className="text-[13.5px] leading-relaxed text-slate-600">{resumen}</p> : null}
          {curso.area ? (
            <p className="flex flex-wrap items-center gap-1.5 text-[12px] text-slate-500">
              <Users className="h-3.5 w-3.5" />
              Área: <span className="font-semibold text-slate-700">{curso.area}</span>
            </p>
          ) : null}
          <div className="flex items-center justify-between pt-1">
            {bloqueado ? <EstadoBloqueo /> : <span className="text-[12px] font-semibold" style={{ color: DORADO }}>Certificación digital incluida</span>}
            <button
              type="button"
              disabled={bloqueado}
              onClick={() => onAbrir(curso)}
              className="rounded-lg px-3.5 py-2 text-[13px] font-bold text-white transition disabled:cursor-not-allowed disabled:bg-slate-300"
              style={{ background: bloqueado ? undefined : AZUL }}
            >
              {bloqueado ? "No disponible" : "Ver contenido"}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onAbrir(curso)}
      disabled={bloqueado}
      className="group relative flex w-full flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#003B7A]/30 hover:shadow-md disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-sm"
    >
      <div className="flex w-full items-start gap-3">
        <Distintivo curso={curso} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[15px] font-extrabold leading-snug text-slate-900 group-hover:text-[#003B7A]">
            {nombre}
          </h3>
          <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-slate-500">{resumen}</p>
        </div>
      </div>
      <div className="flex w-full flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-100 pt-3 text-[11.5px] text-slate-500">
        <span className="rounded-full bg-[#003B7A]/8 px-2 py-0.5 font-semibold text-[#003B7A]">Virtual</span>
        {curso.duracion_horas ? (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" /> {curso.duracion_horas} h
          </span>
        ) : null}
        <span className="font-semibold uppercase tracking-wide">{curso.categoria || "Curso"}</span>
        <EtiquetaConvenio curso={curso} />
        {bloqueado ? <span className="ml-auto"><EstadoBloqueo /></span> : null}
      </div>
    </button>
  );
}
