import { BookOpen, Plus, Trash2 } from "lucide-react";

/** Biblioteca APA 7 del documento, con inserción de cita en el cursor. */
export function PanelReferenciasTesis({
  referencias,
  alInsertarCita,
  alAbrirFormulario,
  alEliminar,
  eliminando,
}) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={alAbrirFormulario}
        className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-slate-300 bg-white px-2 py-2 text-[11.5px] font-medium text-[#003b7a] hover:border-[#003b7a] hover:bg-blue-50"
      >
        <Plus className="h-3.5 w-3.5" /> Agregar referencia
      </button>

      {!referencias.length && (
        <p className="px-1 py-3 text-[11.5px] leading-relaxed text-slate-400">
          La biblioteca está vacía. Agrega una referencia para citarla con un clic.
        </p>
      )}

      {referencias.map((referencia) => (
        <article
          key={referencia.id}
          className="rounded-md border border-slate-200 bg-white p-2.5 shadow-sm"
        >
          <p className="font-serif text-[10.8px] leading-relaxed text-slate-700">
            {referencia.texto_apa}
          </p>
          <div className="mt-2 flex items-center justify-between gap-1">
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[9.5px] text-slate-500">
              @{referencia.clave_cita}
            </code>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => alInsertarCita(referencia)}
                className="inline-flex items-center gap-1 rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-[#003b7a] hover:bg-blue-50"
              >
                <BookOpen className="h-3 w-3" /> Citar
              </button>
              <button
                type="button"
                onClick={() => alEliminar(referencia)}
                disabled={eliminando === referencia.id}
                className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                title="Eliminar referencia"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
