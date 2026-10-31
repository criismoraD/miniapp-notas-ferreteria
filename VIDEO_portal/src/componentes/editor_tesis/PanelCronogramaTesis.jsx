import { useState } from "react";
import { CalendarDays, CheckCircle2, Clock, Loader2, Plus, Trash2, Wand2 } from "lucide-react";

function formatearFecha(valor) {
  if (!valor) return "Sin fecha";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "Sin fecha";
  return fecha.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Cronograma academico del proyecto: hitos comprometidos y su estado.
 *
 * Existe porque el modal de publicacion pide un "entregable del cronograma" y
 * antes no habia donde crearlo: el asesor quedaba bloqueado sin poder publicar
 * una entrega final. Las fechas pueden escribirse a mano o traerse de las
 * cuotas del contrato, que ya tienen su vencimiento.
 */
export function PanelCronogramaTesis({
  hitos = [],
  alCrear,
  alEliminar,
  alGenerarDesdeCuotas,
  ocupado = false,
}) {
  const [nombre, setNombre] = useState("");
  const [fechaLimite, setFechaLimite] = useState("");
  const [error, setError] = useState("");

  const entregados = hitos.filter((hito) => hito.entregado).length;

  const enviar = async (evento) => {
    evento.preventDefault();
    if (nombre.trim().length < 3) {
      setError("Escribe un nombre de al menos 3 caracteres.");
      return;
    }
    if (!fechaLimite) {
      setError("Elige la fecha comprometida.");
      return;
    }
    setError("");
    const creado = await alCrear({ nombre: nombre.trim(), fechaLimite });
    if (creado) {
      setNombre("");
      setFechaLimite("");
    }
  };

  return (
    <section className="mb-3 rounded-md border border-slate-200 bg-white">
      <header className="flex items-center justify-between gap-1 border-b border-slate-100 px-2.5 py-1.5">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          <CalendarDays className="h-3 w-3 text-[#d4af37]" /> Cronograma
        </span>
        <span className="text-[9.5px] font-semibold text-slate-400">
          {entregados}/{hitos.length}
        </span>
      </header>

      <div className="space-y-1.5 p-2">
        {!hitos.length && (
          <p className="text-[10.5px] leading-relaxed text-slate-400">
            Aún no hay hitos. Agrega uno o usa las fechas de las cuotas del
            contrato.
          </p>
        )}

        {hitos.map((hito) => (
          <div
            key={hito.id}
            className="flex items-start gap-1.5 rounded border border-slate-100 bg-slate-50/60 px-1.5 py-1"
          >
            <span className="mt-0.5 shrink-0">
              {hito.entregado ? (
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
              ) : (
                <Clock className="h-3 w-3 text-amber-500" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10.5px] font-semibold text-slate-700">
                {hito.nombre}
              </p>
              <p className="text-[9.5px] text-slate-400">
                {formatearFecha(hito.fecha_limite)}
              </p>
            </div>
            {/* Siempre disponible: el backend borra el plan vacío y anula el
                que ya tiene entregas, conservando el historial. */}
            <button
              type="button"
              onClick={() => alEliminar(hito)}
              title={
                hito.entregado
                  ? "Retirar del cronograma (se conserva el historial)"
                  : "Quitar del cronograma"
              }
              className="shrink-0 rounded p-0.5 text-slate-300 hover:bg-rose-50 hover:text-rose-500"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}

        <form onSubmit={enviar} className="space-y-1 border-t border-slate-100 pt-1.5">
          <input
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            placeholder="Capítulo I"
            className="h-6.5 w-full rounded border border-slate-300 px-1.5 text-[10.5px] outline-none focus:border-[#003b7a]"
          />
          <div className="flex gap-1">
            <input
              type="date"
              value={fechaLimite}
              onChange={(evento) => setFechaLimite(evento.target.value)}
              className="h-6.5 min-w-0 flex-1 rounded border border-slate-300 px-1 text-[10px] outline-none focus:border-[#003b7a]"
            />
            <button
              type="submit"
              disabled={ocupado}
              className="inline-flex shrink-0 items-center gap-0.5 rounded bg-[#003b7a] px-1.5 text-[10px] font-semibold text-white hover:bg-[#002b5c] disabled:opacity-60"
            >
              {ocupado ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Plus className="h-3 w-3" />
              )}
            </button>
          </div>
          {error && <p className="text-[9.5px] text-rose-600">{error}</p>}
        </form>

        <button
          type="button"
          onClick={alGenerarDesdeCuotas}
          disabled={ocupado}
          className="inline-flex w-full items-center justify-center gap-1 rounded border border-dashed border-slate-300 px-1.5 py-1 text-[10px] font-semibold text-slate-600 hover:border-[#003b7a] hover:text-[#003b7a] disabled:opacity-60"
        >
          <Wand2 className="h-3 w-3" /> Usar fechas de las cuotas
        </button>
      </div>
    </section>
  );
}
