import { useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Quote,
  Undo2,
  Redo2,
} from "lucide-react";

/**
 * Editor de texto tipo Word del Portal (TipTap, open source MIT).
 *
 * Borrador del tesista: escribe capítulos con formato y los envía al asesor
 * por el chat. Contenido en HTML (se guarda tal cual en el mensaje).
 *
 * `valorInicial` NO se lee solo al montar: si el padre lo cambia por fuera
 * (mejora con IA, transcripción, o vaciar tras enviar) hay que volcárselo al
 * editor con setContent. Sin eso, el texto se actualizaba por debajo y el
 * tesista seguia viendo el anterior, pensando que la IA no funcionaba.
 *
 * @param {string} valorInicial  HTML inicial (borrador guardado).
 * @param {Function} alCambiar   Recibe el HTML en cada cambio.
 * @param {boolean} deshabilitado
 */
export default function EditorTextoPortal({
  valorInicial = "",
  alCambiar,
  deshabilitado = false,
}) {
  // Ultimo HTML que se conoce por ambas partes. Sirve para distinguir "el
  // cambio vino de teclear" (no hay que tocar el editor) de "el padre lo cambio
  // por fuera" (si hay que vuelcarlo), y asi no se monta un bucle.
  const htmlAcordado = useRef(valorInicial);

  const editor = useEditor({
    extensions: [StarterKit],
    content: valorInicial || "<p></p>",
    editable: !deshabilitado,
    onUpdate: ({ editor: instancia }) => {
      const htmlActual = instancia.getHTML();
      htmlAcordado.current = htmlActual;
      alCambiar?.(htmlActual);
    },
  });

  // Volcamiento de los cambios que llegan desde fuera del editor.
  useEffect(() => {
    if (!editor) return;
    if (valorInicial === htmlAcordado.current) return;
    htmlAcordado.current = valorInicial;
    // El segundo argumento (false) evita que setContent dispare onUpdate: si no,
    // el propio volcamiento se devolveria como si el usuario lo hubiera escrito.
    editor.commands.setContent(valorInicial || "<p></p>", false);
  }, [editor, valorInicial]);

  useEffect(() => {
    editor?.setEditable(!deshabilitado);
  }, [deshabilitado, editor]);

  if (!editor) return null;

  const botones = [
    {
      titulo: "Negrita",
      icono: Bold,
      activo: editor.isActive("bold"),
      accion: () => editor.chain().focus().toggleBold().run(),
    },
    {
      titulo: "Cursiva",
      icono: Italic,
      activo: editor.isActive("italic"),
      accion: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      titulo: "Título 1",
      icono: Heading1,
      activo: editor.isActive("heading", { level: 1 }),
      accion: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      titulo: "Título 2",
      icono: Heading2,
      activo: editor.isActive("heading", { level: 2 }),
      accion: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      titulo: "Lista",
      icono: List,
      activo: editor.isActive("bulletList"),
      accion: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      titulo: "Lista numerada",
      icono: ListOrdered,
      activo: editor.isActive("orderedList"),
      accion: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      titulo: "Cita",
      icono: Quote,
      activo: editor.isActive("blockquote"),
      accion: () => editor.chain().focus().toggleBlockquote().run(),
    },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/40 px-2 py-1.5">
        {botones.map(({ titulo, icono: Icono, activo, accion }) => (
          <button
            key={titulo}
            type="button"
            title={titulo}
            aria-label={titulo}
            onClick={accion}
            disabled={deshabilitado}
            className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-muted ${
              activo ? "bg-primary/15 text-primary" : "text-muted-foreground"
            }`}
          >
            <Icono className="h-4 w-4" />
          </button>
        ))}
        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
        <button
          type="button"
          title="Deshacer"
          aria-label="Deshacer"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={deshabilitado}
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Rehacer"
          aria-label="Rehacer"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={deshabilitado}
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>
      <EditorContent
        editor={editor}
        className="min-h-[220px] bg-card px-4 py-3 text-[14px] leading-relaxed text-foreground [&_.tiptap]:min-h-[200px] [&_.tiptap]:outline-none [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-bold [&_ul]:ml-5 [&_ul]:list-disc [&_ol]:ml-5 [&_ol]:list-decimal [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-3 [&_blockquote]:italic"
      />
    </div>
  );
}
