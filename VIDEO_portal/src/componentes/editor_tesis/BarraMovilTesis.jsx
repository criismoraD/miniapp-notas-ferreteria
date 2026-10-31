import {
  Bold,
  BookOpen,
  Italic,
  List,
  ListOrdered,
  ListTree,
  Quote,
  Send,
  Underline as UnderlineIcon,
} from "lucide-react";

/**
 * Modo Redacción Móvil.
 *
 * En pantallas menores a 768 px la cinta desaparece: ocupa media pantalla y
 * obliga a hacer zoom. Queda una barra compacta con lo que de verdad se usa
 * escribiendo desde el teléfono.
 */
export function BarraMovilTesis({
  editor,
  alAbrirPanel,
  alInsertarCita,
  alPublicar,
  estiloActual,
  alCambiarEstilo,
}) {
  if (!editor) return null;
  const cadena = () => editor.chain().focus();

  const boton = "grid h-9 w-9 shrink-0 place-items-center rounded-md border border-slate-200 bg-white text-slate-700 active:bg-slate-100";

  return (
    <div className="border-b border-slate-200 bg-slate-50 px-2 py-1.5">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <select
          value={estiloActual}
          onChange={(evento) => alCambiarEstilo(evento.target.value)}
          className="h-9 shrink-0 rounded-md border border-slate-300 bg-white px-1.5 text-[11.5px] text-slate-700"
        >
          <option value="p">Normal</option>
          <option value="1">Título 1</option>
          <option value="2">Título 2</option>
          <option value="3">Título 3</option>
          <option value="cita">Cita</option>
        </select>

        <button type="button" className={boton} onClick={() => cadena().toggleBold().run()} title="Negrita">
          <Bold className="h-4 w-4" />
        </button>
        <button type="button" className={boton} onClick={() => cadena().toggleItalic().run()} title="Cursiva">
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={boton}
          onClick={() => cadena().toggleUnderline().run()}
          title="Subrayado"
        >
          <UnderlineIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={boton}
          onClick={() => cadena().toggleBulletList().run()}
          title="Viñetas"
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={boton}
          onClick={() => cadena().toggleOrderedList().run()}
          title="Numeración"
        >
          <ListOrdered className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={boton}
          onClick={() => cadena().toggleBlockquote().run()}
          title="Cita larga"
        >
          <Quote className="h-4 w-4" />
        </button>
        <button type="button" className={boton} onClick={alInsertarCita} title="Insertar cita">
          <BookOpen className="h-4 w-4" />
        </button>
        <button type="button" className={boton} onClick={() => alAbrirPanel("indice")} title="Índice">
          <ListTree className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="ml-auto inline-flex h-9 shrink-0 items-center gap-1 rounded-md bg-[#003b7a] px-2.5 text-[11px] font-semibold text-white"
          onClick={alPublicar}
        >
          <Send className="h-3.5 w-3.5" /> Publicar
        </button>
      </div>
    </div>
  );
}
