import { CheckCircle2, Eye, History, Lock, Send, Trash2 } from "lucide-react";

const ESTILO_TIPO = {
  BORRADOR_ASESOR: {
    etiqueta: "Borrador privado",
    clase: "border-slate-200 bg-slate-100 text-slate-600",
    Icono: Lock,
  },
  AVANCE_VISIBLE: {
    etiqueta: "Visible al cliente",
    clase: "border-blue-200 bg-blue-50 text-blue-700",
    Icono: Eye,
  },
  ENTREGABLE_FINAL: {
    etiqueta: "Entrega final",
    clase: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Icono: CheckCircle2,
  },
};

function formatearFecha(valor) {
  if (!valor) return "";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "";
  return fecha.toLocaleString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Historial de versiones con su visibilidad real para el cliente. */
export function PanelVersionesTesis({ versiones, alRestaurar, alPublicar, alAnular }) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={alPublicar}
        className="flex w-full items-center justify-center gap-1.5 rounded-md bg-[#003b7a] px-2 py-2 text-[11.5px] font-semibold text-white hover:bg-[#002b5c]"
      >
        <Send className="h-3.5 w-3.5" /> Publicar versión
      </button>

      {!versiones.length && (
        <p className="px-1 py-3 text-[11.5px] leading-relaxed text-slate-400">
          Todavía no hay versiones. Publica un avance para que el tesista pueda verlo.
        </p>
      )}

      {versiones.map((version) => {
        const estilo = ESTILO_TIPO[version.tipo_version] || ESTILO_TIPO.BORRADOR_ASESOR;
        const Icono = estilo.Icono;
        return (
          <article key={version.id} className="rounded-md border border-slate-200 bg-white p-2.5">
            <div className="flex items-start gap-2">
              <span className="mt-0.5 inline-flex h-6 w-8 shrink-0 items-center justify-center rounded bg-slate-100 font-mono text-[10px] font-semibold text-slate-600">
                v{version.numero_version}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11.5px] font-semibold text-slate-800">
                  {version.titulo_version}
                </p>
                <p className="text-[10px] text-slate-400">
                  {formatearFecha(version.created_at)}
                  {version.autor_nombre ? ` · ${version.autor_nombre}` : ""}
                </p>
              </div>
            </div>

            {version.resumen_cambio && (
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-500">
                {version.resumen_cambio}
              </p>
            )}

            <div className="mt-2 flex items-center justify-between gap-1">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold ${estilo.clase}`}
              >
                <Icono className="h-2.5 w-2.5" /> {estilo.etiqueta}
              </span>
              <div className="flex items-center gap-1">
                {alAnular && (
                  <button
                    type="button"
                    onClick={() => alAnular(version)}
                    className="rounded border border-slate-200 p-0.5 text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500"
                    title="Retirar esta versión: deja de verse en el portal del cliente"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => alRestaurar(version)}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-600 hover:bg-slate-50"
                  title="Cargar esta versión en el editor"
                >
                  <History className="h-3 w-3" /> Cargar
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
