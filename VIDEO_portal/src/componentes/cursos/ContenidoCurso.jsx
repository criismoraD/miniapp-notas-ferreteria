import { ArrowLeft, ArrowRight, Clock, GraduationCap, Layers } from "lucide-react";
import ReproductorLeccion from "./ReproductorLeccion";
import TemarioCurso from "./TemarioCurso";

function ficha(valor, Icono) {
  if (!valor) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-[12px] font-semibold text-slate-600">
      <Icono className="h-3.5 w-3.5" />
      {valor}
    </span>
  );
}

export default function ContenidoCurso({ estructura, leccionActiva, onVolver, onElegir }) {
  const { curso, modulos, total_lecciones } = estructura;
  const todas = modulos.flatMap((modulo) =>
    modulo.lecciones.map((leccion) => ({ leccion, modulo })),
  );
  const posicion = todas.findIndex((item) => item.leccion.id === leccionActiva);
  const anterior = posicion > 0 ? todas[posicion - 1] : null;
  const siguiente = posicion >= 0 && posicion < todas.length - 1 ? todas[posicion + 1] : null;
  const actual = posicion >= 0 ? todas[posicion] : null;

  const aprendera = Array.isArray(curso.que_aprendera)
    ? curso.que_aprendera
    : curso.que_aprendera
      ? curso.que_aprendera.split(/(?<=[.;])\s+/).filter(Boolean)
      : [];
  const objetivo = Array.isArray(curso.objetivos) && curso.objetivos.length
    ? curso.objetivos
    : curso.objetivo
      ? [curso.objetivo]
      : [];

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onVolver}
        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#003B7A] transition hover:gap-2.5 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </button>

      <header className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-[#003B7A] via-[#0F265C] to-[#D4AF37]" />
        <div className="space-y-3 p-5">
          <p className="font-display text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-400">
            {curso.codigo}
            {curso.categoria ? ` · ${curso.categoria}` : ""}
          </p>
          <h1 className="font-display text-2xl font-extrabold leading-tight text-slate-900">
            {curso.nombre}
          </h1>
          <div className="flex flex-wrap gap-2">
            {ficha("Virtual", GraduationCap)}
            {ficha(curso.duracion_horas ? `${curso.duracion_horas} horas` : null, Clock)}
            {ficha(`${modulos.length} módulos · ${total_lecciones} lecciones`, Layers)}
            {ficha(curso.universidad_convenio ? `Convenio ${curso.universidad_convenio}` : null, GraduationCap)}
          </div>
          {curso.descripcion_breve || curso.descripcion ? (
            <p className="text-[13.5px] leading-relaxed text-slate-600">
              {curso.descripcion_breve || curso.descripcion}
            </p>
          ) : null}
          {objetivo.length ? (
            <div className="rounded-xl bg-[#003B7A]/5 p-4">
              <h2 className="font-display text-[12px] font-extrabold uppercase tracking-wide text-[#003B7A]">
                Objetivo del curso
              </h2>
              <ul className="mt-2 space-y-1.5">
                {objetivo.map((linea, indice) => (
                  <li key={indice} className="flex gap-2 text-[13px] leading-relaxed text-slate-700">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />
                    {linea}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {aprendera.length ? (
            <details className="group rounded-xl border border-slate-200">
              <summary className="cursor-pointer list-none px-4 py-3 font-display text-[13px] font-bold text-slate-700">
                ¿Qué vas a aprender al terminarlo?
              </summary>
              <ul className="space-y-2 border-t border-slate-100 px-4 py-3">
                {aprendera.map((linea, indice) => (
                  <li key={indice} className="flex gap-2.5 text-[13px] leading-relaxed text-slate-600">
                    <span className="font-display text-[12px] font-extrabold text-[#003B7A]">
                      {String(indice + 1).padStart(2, "0")}
                    </span>
                    {linea}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
          {curso.herramientas?.length ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[12px] font-semibold text-slate-500">Herramientas:</span>
              {curso.herramientas.map((herramienta) => (
                <span
                  key={herramienta}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11.5px] text-slate-600"
                >
                  {herramienta}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
          <TemarioCurso
            key={curso.id}
            modulos={modulos}
            leccionActiva={leccionActiva}
            onElegir={onElegir}
          />
        </aside>

        <main className="min-w-0 space-y-4">
          {actual ? (
            <p className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
              {actual.modulo.titulo.replace(/^Módulo \d+\.\s*/, "")} · lección {posicion + 1} de{" "}
              {todas.length}
            </p>
          ) : null}
          <ReproductorLeccion leccion={actual ? actual.leccion : null} />
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
            {anterior ? (
              <button
                type="button"
                onClick={() => onElegir(anterior.leccion.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-600 transition hover:border-[#003B7A]/35 hover:text-[#003B7A]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="max-w-[160px] truncate">{anterior.leccion.titulo}</span>
              </button>
            ) : (
              <span />
            )}
            {siguiente ? (
              <button
                type="button"
                onClick={() => onElegir(siguiente.leccion.id)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-bold text-white shadow-sm transition hover:opacity-90"
                style={{ background: "#003B7A" }}
              >
                <span className="max-w-[180px] truncate">{siguiente.leccion.titulo}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <span className="text-[12.5px] font-semibold text-[#8A6A15]">
                Has llegado al final del curso
              </span>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
