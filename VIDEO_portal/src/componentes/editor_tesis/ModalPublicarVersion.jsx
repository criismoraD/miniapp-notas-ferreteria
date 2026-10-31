import { useEffect, useState } from "react";
import { CalendarPlus, CheckCircle2, Eye, Loader2, Lock, Send, X } from "lucide-react";

const OPCIONES = [
  {
    valor: "BORRADOR_ASESOR",
    titulo: "Borrador del asesor",
    descripcion: "Copia de seguridad en la nube. Solo la ves tú y coordinación.",
    Icono: Lock,
    clase: "border-slate-300 bg-slate-50",
  },
  {
    valor: "AVANCE_VISIBLE",
    titulo: "Avance visible",
    descripcion: "Se publica en el portal del cliente para que revise el avance.",
    Icono: Eye,
    clase: "border-blue-300 bg-blue-50",
  },
  {
    valor: "ENTREGABLE_FINAL",
    titulo: "Entregable final",
    descripcion: "Entrega formal de un capítulo del cronograma académico.",
    Icono: CheckCircle2,
    clase: "border-emerald-300 bg-emerald-50",
  },
];

/** Modal para publicar una versión eligiendo su visibilidad. */
export function ModalPublicarVersion({
  abierto,
  alCerrar,
  alPublicar,
  entregables = [],
  guardando,
  alCrearHito,
  guardandoHito = false,
}) {
  const [tipo, setTipo] = useState("AVANCE_VISIBLE");
  const [titulo, setTitulo] = useState("");
  const [resumen, setResumen] = useState("");
  const [entregableId, setEntregableId] = useState("");
  const [nombreHito, setNombreHito] = useState("");
  const [fechaHito, setFechaHito] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!abierto) return;
    setTipo("AVANCE_VISIBLE");
    setTitulo("");
    setResumen("");
    setEntregableId("");
    setNombreHito("");
    setFechaHito("");
    setError("");
  }, [abierto]);

  if (!abierto) return null;

  const crearHito = async () => {
    if (nombreHito.trim().length < 3) {
      setError("El nombre del hito debe tener al menos 3 caracteres.");
      return;
    }
    if (!fechaHito) {
      setError("Elige la fecha comprometida del hito.");
      return;
    }
    setError("");
    const creado = await alCrearHito({
      nombre: nombreHito.trim(),
      fechaLimite: fechaHito,
    });
    if (creado) {
      // El hito recién creado queda seleccionado: el asesor vino aquí a
      // publicar, no a salir a crear el cronograma y volver.
      setEntregableId(creado.id);
      setNombreHito("");
      setFechaHito("");
    }
  };

  const enviar = (evento) => {
    evento.preventDefault();
    if (titulo.trim().length < 3) {
      setError("Escribe un título de al menos 3 caracteres.");
      return;
    }
    if (tipo === "ENTREGABLE_FINAL" && !entregableId) {
      setError("Selecciona el entregable del cronograma al que corresponde.");
      return;
    }
    setError("");
    alPublicar({
      tipo_version: tipo,
      titulo_version: titulo.trim(),
      resumen_cambio: resumen.trim() || null,
      entregable_id: tipo === "ENTREGABLE_FINAL" ? entregableId : null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <form onSubmit={enviar} className="w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-[14px] font-semibold text-slate-900">Publicar versión</h3>
            <p className="text-[11px] text-slate-500">
              Se guarda una foto inmutable del documento tal como está ahora.
            </p>
          </div>
          <button type="button" onClick={alCerrar} className="rounded p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 px-5 py-4">
          <div className="space-y-2">
            {OPCIONES.map((opcion) => {
              const activo = tipo === opcion.valor;
              return (
                <button
                  key={opcion.valor}
                  type="button"
                  onClick={() => setTipo(opcion.valor)}
                  className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    activo ? `${opcion.clase} ring-1 ring-[#003b7a]/20` : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <opcion.Icono
                    className={`mt-0.5 h-4 w-4 ${activo ? "text-[#003b7a]" : "text-slate-400"}`}
                  />
                  <span>
                    <span className="block text-[12px] font-semibold text-slate-800">
                      {opcion.titulo}
                    </span>
                    <span className="block text-[10.5px] leading-snug text-slate-500">
                      {opcion.descripcion}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
              Título de la versión
            </span>
            <input
              value={titulo}
              onChange={(evento) => setTitulo(evento.target.value)}
              placeholder="Avance del capítulo I"
              className="h-9 rounded-md border border-slate-300 px-2.5 text-[12.5px] outline-none focus:border-[#003b7a]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
              Resumen del cambio (opcional)
            </span>
            <input
              value={resumen}
              onChange={(evento) => setResumen(evento.target.value)}
              placeholder="Se corrigió la realidad problemática y se agregaron citas."
              className="h-9 rounded-md border border-slate-300 px-2.5 text-[12.5px] outline-none focus:border-[#003b7a]"
            />
          </label>

          {tipo === "ENTREGABLE_FINAL" && (
            <div className="flex flex-col gap-1">
              <span className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
                Entregable del cronograma
              </span>

              {entregables.length > 0 && (
                <select
                  value={entregableId}
                  onChange={(evento) => setEntregableId(evento.target.value)}
                  className="h-9 rounded-md border border-slate-300 px-2 text-[12.5px] outline-none focus:border-[#003b7a]"
                >
                  <option value="">Selecciona un entregable</option>
                  {entregables.map((hito) => (
                    <option key={hito.id} value={hito.id}>
                      {hito.nombre}
                      {hito.entregado ? " · ya entregado" : ""}
                    </option>
                  ))}
                </select>
              )}

              {!entregables.length && (
                <div className="rounded-md border border-amber-200 bg-amber-50 p-2.5">
                  <p className="text-[10.5px] leading-snug text-amber-800">
                    Este proyecto todavía no tiene cronograma. Crea el primer hito
                    aquí mismo y quedará seleccionado.
                  </p>
                  <div className="mt-1.5 flex gap-1.5">
                    <input
                      value={nombreHito}
                      onChange={(evento) => setNombreHito(evento.target.value)}
                      placeholder="Capítulo I"
                      className="h-8 min-w-0 flex-1 rounded border border-amber-300 bg-white px-2 text-[11.5px] outline-none focus:border-[#003b7a]"
                    />
                    <input
                      type="date"
                      value={fechaHito}
                      onChange={(evento) => setFechaHito(evento.target.value)}
                      className="h-8 rounded border border-amber-300 bg-white px-1.5 text-[11px] outline-none focus:border-[#003b7a]"
                    />
                    <button
                      type="button"
                      onClick={crearHito}
                      disabled={guardandoHito}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded bg-[#003b7a] px-2 text-[11px] font-semibold text-white hover:bg-[#002b5c] disabled:opacity-60"
                    >
                      {guardandoHito ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <CalendarPlus className="h-3 w-3" />
                      )}
                      Crear
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {error && (
            <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={alCerrar}
            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-[12px] text-slate-700 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#003b7a] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#002b5c] disabled:opacity-60"
          >
            {guardando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Publicar
          </button>
        </div>
      </form>
    </div>
  );
}
