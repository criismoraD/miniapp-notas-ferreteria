import { Search, Sparkles, X } from "lucide-react";

export default function BuscadorCursos({ valor, onChange, carrera, carrerasCoincidentes }) {
  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={valor}
          onChange={(evento) => onChange(evento.target.value)}
          placeholder="Busca por carrera, área o palabra clave: software, enfermería, Excel, logística…"
          aria-label="Buscar cursos por carrera o palabra clave"
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-10 text-[14px] text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#003B7A]/50 focus:ring-2 focus:ring-[#003B7A]/12"
        />
        {valor ? (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Limpiar la búsqueda"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {carrera ? (
        <p className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-slate-600">
          <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
          Tu carrera detectada:
          <span className="rounded-full bg-[#003B7A]/8 px-2 py-0.5 font-bold text-[#003B7A]">
            {carrera.nombre || carrera.texto}
          </span>
          <span className="text-slate-400">{carrera.grupo}</span>
        </p>
      ) : null}

      {carrerasCoincidentes?.length ? (
        <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
          <span className="font-semibold text-slate-500">Carreras relacionadas:</span>
          {carrerasCoincidentes.slice(0, 3).map((coincidencia) => (
            <span
              key={coincidencia.grupo}
              className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-slate-600"
              title={(coincidencia.carreras || []).join(", ")}
            >
              {coincidencia.grupo}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
