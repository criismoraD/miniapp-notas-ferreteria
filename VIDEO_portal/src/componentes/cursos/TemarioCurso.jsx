import { useState } from "react";
import { BookOpen, ChevronDown, PlayCircle } from "lucide-react";

export default function TemarioCurso({ modulos, leccionActiva, onElegir }) {
  // Al abrir el curso se despliega el módulo de la lección en pantalla; después
  // solo manda el estudiante. El componente se desmonta al volver al catálogo.
  const [abiertos, setAbiertos] = useState(() => {
    const inicial = modulos.find((modulo) =>
      modulo.lecciones.some((leccion) => leccion.id === leccionActiva),
    );
    return new Set(inicial ? [inicial.id] : []);
  });

  function alternar(id) {
    setAbiertos((previo) => {
      const siguiente = new Set(previo);
      if (siguiente.has(id)) siguiente.delete(id);
      else siguiente.add(id);
      return siguiente;
    });
  }

  return (
    <nav className="space-y-2" aria-label="Temario del curso">
      {modulos.length === 0 ? (
        <p className="rounded-lg bg-slate-50 p-3 text-[13px] text-slate-500">
          Este curso todavía no tiene módulos publicados.
        </p>
      ) : null}
      {modulos.map((modulo, indice) => {
        const abierto = abiertos.has(modulo.id);
        return (
          <div
            key={modulo.id}
            className={`overflow-hidden rounded-xl border bg-white transition ${
              abierto ? "border-[#003B7A]/25 shadow-sm" : "border-slate-200"
            }`}
          >
            <button
              type="button"
              onClick={() => alternar(modulo.id)}
              aria-expanded={abierto}
              className="flex w-full items-start gap-3 px-3.5 py-3 text-left transition hover:bg-slate-50/80"
            >
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display text-[12px] font-extrabold ${
                  abierto ? "bg-[#003B7A] text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {indice + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[13.5px] font-bold leading-snug text-slate-900">
                  {modulo.titulo.replace(/^Módulo \d+\.\s*/, "") || modulo.titulo}
                </span>
                <span className="mt-0.5 block text-[11.5px] text-slate-500">
                  {modulo.lecciones.length} lecciones
                </span>
              </span>
              <ChevronDown
                className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform ${abierto ? "rotate-180" : ""}`}
              />
            </button>

            {abierto ? (
              <div className="border-t border-slate-100 bg-slate-50/40 px-2 py-2">
                {modulo.descripcion ? (
                  <p className="px-2 pb-2 text-[11.5px] leading-relaxed text-slate-500">
                    {modulo.descripcion}
                  </p>
                ) : null}
                <ul className="space-y-0.5">
                  {modulo.lecciones.map((leccion, orden) => {
                    const activa = leccion.id === leccionActiva;
                    return (
                      <li key={leccion.id}>
                        <button
                          type="button"
                          onClick={() => onElegir(leccion.id)}
                          aria-current={activa ? "page" : undefined}
                          className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition ${
                            activa
                              ? "bg-white font-semibold text-[#003B7A] shadow-sm ring-1 ring-[#003B7A]/15"
                              : "text-slate-700 hover:bg-white/70"
                          }`}
                        >
                          {leccion.tipo === "video" ? (
                            <PlayCircle
                              className={`mt-0.5 h-4 w-4 shrink-0 ${activa ? "text-[#D4AF37]" : "text-slate-400"}`}
                            />
                          ) : (
                            <BookOpen
                              className={`mt-0.5 h-4 w-4 shrink-0 ${activa ? "text-[#003B7A]" : "text-slate-400"}`}
                            />
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block leading-snug">
                              {orden + 1}. {leccion.titulo}
                            </span>
                            {leccion.duracion_minutos ? (
                              <span className="text-[11px] text-slate-400">
                                {leccion.duracion_minutos} min
                              </span>
                            ) : null}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}
