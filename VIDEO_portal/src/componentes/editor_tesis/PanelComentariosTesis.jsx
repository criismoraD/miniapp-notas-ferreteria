import { useState } from "react";
import { CheckCircle2, Loader2, MessageSquare, RotateCcw, Send } from "lucide-react";

/** Comentarios del asesor sobre el documento o una versión publicada. */
export function PanelComentariosTesis({ comentarios, alCrear, alCambiarEstado, creando }) {
  const [texto, setTexto] = useState("");

  const enviar = () => {
    const limpio = texto.trim();
    if (!limpio) return;
    alCrear(limpio);
    setTexto("");
  };

  return (
    <div className="space-y-2">
      <div className="rounded-md border border-slate-200 bg-white p-2">
        <textarea
          rows={3}
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          placeholder="Escribe una observación para el tesista o para coordinación."
          className="w-full resize-none rounded border border-slate-200 px-2 py-1.5 text-[11.5px] text-slate-700 outline-none focus:border-[#003b7a]"
        />
        <button
          type="button"
          onClick={enviar}
          disabled={creando || !texto.trim()}
          className="mt-1.5 inline-flex w-full items-center justify-center gap-1.5 rounded bg-[#003b7a] px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-[#002b5c] disabled:opacity-50"
        >
          {creando ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
          Agregar comentario
        </button>
      </div>

      {!comentarios.length && (
        <p className="px-1 py-2 text-[11.5px] text-slate-400">
          Sin comentarios por ahora.
        </p>
      )}

      {comentarios.map((comentario) => {
        const resuelto = comentario.estado === "RESUELTO";
        return (
          <article
            key={comentario.id}
            className={`rounded-md border bg-white p-2.5 ${
              resuelto ? "border-slate-200 opacity-60" : "border-amber-200"
            }`}
          >
            <div className="mb-1 flex items-center gap-1.5">
              <MessageSquare className="h-3 w-3 text-[#d4af37]" />
              <strong className="text-[10.5px] text-slate-800">
                {comentario.autor_nombre || "Usuario"}
              </strong>
              <span className="ml-auto text-[9px] text-slate-400">
                {comentario.autor_tipo === "CLIENTE" ? "Cliente" : "Asesor"}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-600">{comentario.texto}</p>
            <button
              type="button"
              onClick={() => alCambiarEstado(comentario)}
              className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#003b7a] hover:underline"
            >
              {resuelto ? (
                <>
                  <RotateCcw className="h-2.5 w-2.5" /> Reabrir
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-2.5 w-2.5" /> Marcar resuelto
                </>
              )}
            </button>
          </article>
        );
      })}
    </div>
  );
}
