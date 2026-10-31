import { useMemo } from "react";
import { ListTree } from "lucide-react";

/**
 * Índice navegable construido desde el árbol del documento (no del DOM).
 * Cada capítulo muestra su conteo de palabras, que es lo que revisa el asesor
 * antes de publicar un avance.
 */
export function PanelIndiceTesis({ editor, alIrATitulo }) {
  const capitulos = useMemo(() => {
    if (!editor) return [];
    const nodos = editor.getJSON()?.content || [];
    const lista = [];
    let actual = null;
    let orden = 0;

    nodos.forEach((nodo) => {
      const nivel = nodo.type === "heading" ? Number(nodo.attrs?.level || 0) : 0;
      const texto = (nodo.content || [])
        .filter((hijo) => hijo.type === "text")
        .map((hijo) => hijo.text)
        .join(" ")
        .trim();

      if (nivel === 1) {
        actual = { titulo: texto || "Capítulo sin título", palabras: 0, orden: orden++ };
        lista.push(actual);
        return;
      }
      if (nivel > 1 && texto) {
        lista.push({ titulo: texto, nivel, palabras: 0, orden: orden++ });
        return;
      }
      if (actual) {
        const palabras = (nodo.content || [])
          .map((hijo) => (hijo.type === "text" ? hijo.text : ""))
          .join(" ")
          .split(/\s+/)
          .filter(Boolean).length;
        actual.palabras += palabras;
      }
    });

    return lista;
  }, [editor, editor?.state]);

  if (!capitulos.length) {
    return (
      <p className="px-2 py-4 text-[11.5px] leading-relaxed text-slate-400">
        Aún no hay títulos. Aplica «Título 1» para crear un capítulo y aparecerá aquí.
      </p>
    );
  }

  return (
    <div className="space-y-0.5">
      {capitulos.map((item, posicion) => (
        <button
          key={`${item.orden}-${posicion}`}
          type="button"
          onClick={() => alIrATitulo(item.orden)}
          className="flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] leading-snug text-slate-700 hover:bg-blue-50 hover:text-[#003b7a]"
          style={{ paddingLeft: `${8 + Math.max(0, (item.nivel || 1) - 1) * 12}px` }}
        >
          <ListTree className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="min-w-0 flex-1">
            <span className={item.nivel === 1 ? "font-semibold" : ""}>{item.titulo}</span>
            {item.nivel === 1 && (
              <span className="mt-0.5 block text-[10px] text-slate-400">
                {item.palabras.toLocaleString("es-PE")} palabras
              </span>
            )}
          </span>
        </button>
      ))}
    </div>
  );
}
