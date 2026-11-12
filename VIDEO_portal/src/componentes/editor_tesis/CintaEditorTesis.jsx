import { useMemo, useRef } from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  BookOpen,
  Cloud,
  Download,
  Eye,
  FileDown,
  FileText,
  FileUp,
  History,
  Image as ImageIcon,
  Italic,
  List,
  ListOrdered,
  ListTree,
  Loader2,
  Maximize2,
  MessageSquare,
  Minus,
  PenLine,
  Plus,
  Quote,
  Redo2,
  Save,
  Send,
  SpellCheck,
  Strikethrough,
  Subscript,
  Superscript,
  Table2,
  Underline as UnderlineIcon,
  Undo2,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utilidades";

/**
 * Cinta de opciones del editor de tesis.
 *
 * Se separa de la página para que `EditorTesis.jsx` no crezca sin control,
 * como exige AGENTS.md §3.2 (cero archivos monolíticos).
 */

const PESTANAS = [
  { clave: "inicio", etiqueta: "Inicio" },
  { clave: "insertar", etiqueta: "Insertar" },
  { clave: "referencias", etiqueta: "Referencias" },
  { clave: "revisar", etiqueta: "Revisar" },
  { clave: "vista", etiqueta: "Vista" },
];

function Boton({ activo = false, onClick, titulo, children, className }) {
  return (
    <button
      type="button"
      title={titulo}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 text-[12px] text-slate-700 transition-colors hover:border-slate-200 hover:bg-slate-100",
        activo && "border-blue-200 bg-blue-50 text-blue-700",
        className,
      )}
    >
      {children}
    </button>
  );
}

function Grupo({ titulo, children }) {
  return (
    <div className="flex shrink-0 flex-col gap-1 border-r border-slate-200 px-2.5 last:border-r-0">
      <span className="px-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
        {titulo}
      </span>
      <div className="flex flex-wrap items-center gap-0.5">{children}</div>
    </div>
  );
}

export function CintaEditorTesis({
  editor,
  pestana,
  alCambiarPestana,
  alInsertarSalto,
  alInsertarTabla,
  alInsertarImagen,
  alImportarWord,
  alAbrirPanel,
  alPublicar,
  alExportar,
  alGuardarRespaldo,
  alRestaurarRespaldo,
  alActualizarBibliografia,
  alGuardarAhora,
  estadoGuardado,
  zoom,
  alCambiarZoom,
  modoBorrador,
  alCambiarModo,
  alAlternarEnfoque,
  alAlternarOrtografia,
  ortografiaActiva,
  alAlternarVistaPrevia,
}) {
  const archivoRef = useRef(null);

  const estiloActual = useMemo(() => {
    if (!editor) return "p";
    for (const nivel of [1, 2, 3, 4, 5]) {
      if (editor.isActive("heading", { level: nivel })) return String(nivel);
    }
    if (editor.isActive("blockquote")) return "cita";
    return "p";
  }, [editor, editor?.state]);

  if (!editor) return null;

  const cadena = () => editor.chain().focus();

  const aplicarEstilo = (valor) => {
    if (valor === "p") cadena().setParagraph().run();
    else if (valor === "cita") cadena().toggleBlockquote().run();
    else cadena().setHeading({ level: Number(valor) }).run();
  };

  return (
    <div className="border-b border-slate-200 bg-slate-50">
      <div className="flex items-end gap-1 border-b border-slate-200 bg-slate-100 px-3">
        {PESTANAS.map((item) => (
          <button
            key={item.clave}
            type="button"
            onClick={() => alCambiarPestana(item.clave)}
            className={cn(
              "border-b-2 border-transparent px-3 py-2 text-[12.5px] text-slate-600 transition-colors hover:bg-white/70 hover:text-slate-900",
              pestana === item.clave && "border-[#d4af37] bg-slate-50 font-semibold text-[#003b7a]",
            )}
          >
            {item.etiqueta}
          </button>
        ))}

        <div className="ml-auto flex items-center gap-2 pb-1.5 text-[11px] text-slate-500">
          {estadoGuardado === "guardando" && (
            <span className="inline-flex items-center gap-1.5 text-amber-600">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Guardando
            </span>
          )}
          {estadoGuardado === "guardado" && (
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <Cloud className="h-3.5 w-3.5" /> Guardado
            </span>
          )}
          {estadoGuardado === "error" && (
            <span className="inline-flex items-center gap-1.5 text-rose-600">
              <Cloud className="h-3.5 w-3.5" /> Sin conexión
            </span>
          )}
          <button
            type="button"
            onClick={alGuardarAhora}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
          >
            <Save className="h-3.5 w-3.5" /> Guardar
          </button>
        </div>
      </div>

      <div className="flex min-h-[70px] items-stretch overflow-x-auto py-1.5">
        {pestana === "inicio" && (
          <>
            <Grupo titulo="Estilo">
              <select
                value={estiloActual}
                onChange={(evento) => aplicarEstilo(evento.target.value)}
                className="h-8 min-w-[150px] rounded-md border border-slate-300 bg-white px-2 text-[12px] text-slate-700"
              >
                <option value="p">Normal (APA)</option>
                <option value="1">Título 1 · Capítulo</option>
                <option value="2">Título 2 · 1.1</option>
                <option value="3">Título 3 · 1.1.1</option>
                <option value="4">Título 4</option>
                <option value="5">Título 5</option>
                <option value="cita">Cita larga</option>
              </select>
            </Grupo>

            <Grupo titulo="Documento">
              <Boton
                titulo="Subir un Word (.docx) y seguir editandolo aqui"
                onClick={alImportarWord}
              >
                <FileUp className="h-4 w-4" /> Subir Word
              </Boton>
            </Grupo>

            <Grupo titulo="Fuente">
              <Boton
                titulo="Negrita (Ctrl+B)"
                activo={editor.isActive("bold")}
                onClick={() => cadena().toggleBold().run()}
              >
                <Bold className="h-4 w-4" />
              </Boton>
              <Boton
                titulo="Cursiva (Ctrl+I)"
                activo={editor.isActive("italic")}
                onClick={() => cadena().toggleItalic().run()}
              >
                <Italic className="h-4 w-4" />
              </Boton>
              <Boton
                titulo="Subrayado (Ctrl+U)"
                activo={editor.isActive("underline")}
                onClick={() => cadena().toggleUnderline().run()}
              >
                <UnderlineIcon className="h-4 w-4" />
              </Boton>
              <Boton
                titulo="Tachado"
                activo={editor.isActive("strike")}
                onClick={() => cadena().toggleStrike().run()}
              >
                <Strikethrough className="h-4 w-4" />
              </Boton>
              <Boton
                titulo="Superíndice"
                activo={editor.isActive("superscript")}
                onClick={() => cadena().toggleSuperscript().run()}
              >
                <Superscript className="h-4 w-4" />
              </Boton>
              <Boton
                titulo="Subíndice"
                activo={editor.isActive("subscript")}
                onClick={() => cadena().toggleSubscript().run()}
              >
                <Subscript className="h-4 w-4" />
              </Boton>
            </Grupo>

            <Grupo titulo="Párrafo">
              <Boton
                titulo="Alinear a la izquierda"
                activo={editor.isActive({ textAlign: "left" })}
                onClick={() => cadena().setTextAlign("left").run()}
              >
                <AlignLeft className="h-4 w-4" />
              </Boton>
              <Boton
                titulo="Centrar"
                activo={editor.isActive({ textAlign: "center" })}
                onClick={() => cadena().setTextAlign("center").run()}
              >
                <AlignCenter className="h-4 w-4" />
              </Boton>
              <Boton
                titulo="Alinear a la derecha"
                activo={editor.isActive({ textAlign: "right" })}
                onClick={() => cadena().setTextAlign("right").run()}
              >
                <AlignRight className="h-4 w-4" />
              </Boton>
              <Boton
                titulo="Justificar"
                activo={editor.isActive({ textAlign: "justify" })}
                onClick={() => cadena().setTextAlign("justify").run()}
              >
                <AlignJustify className="h-4 w-4" />
              </Boton>
              <Boton
                titulo="Viñetas"
                activo={editor.isActive("bulletList")}
                onClick={() => cadena().toggleBulletList().run()}
              >
                <List className="h-4 w-4" />
              </Boton>
              <Boton
                titulo="Numeración"
                activo={editor.isActive("orderedList")}
                onClick={() => cadena().toggleOrderedList().run()}
              >
                <ListOrdered className="h-4 w-4" />
              </Boton>
              <Boton titulo="Cita larga" onClick={() => cadena().toggleBlockquote().run()}>
                <Quote className="h-4 w-4" />
              </Boton>
            </Grupo>

            <Grupo titulo="Historial">
              <Boton titulo="Deshacer (Ctrl+Z)" onClick={() => cadena().undo().run()}>
                <Undo2 className="h-4 w-4" />
              </Boton>
              <Boton titulo="Rehacer (Ctrl+Y)" onClick={() => cadena().redo().run()}>
                <Redo2 className="h-4 w-4" />
              </Boton>
            </Grupo>

            <Grupo titulo="Respaldo">
              <Boton titulo="Descargar copia local (.cea-tesis.json)" onClick={alGuardarRespaldo}>
                <Download className="h-4 w-4" /> Copia local
              </Boton>
              <Boton titulo="Restaurar una copia local" onClick={alRestaurarRespaldo}>
                <Upload className="h-4 w-4" /> Restaurar
              </Boton>
            </Grupo>
          </>
        )}

        {pestana === "insertar" && (
          <>
            <Grupo titulo="Documento">
              <Boton
                titulo="Subir un Word (.docx) y seguir editandolo aqui"
                onClick={alImportarWord}
              >
                <FileUp className="h-4 w-4" /> Subir Word
              </Boton>
            </Grupo>

            <Grupo titulo="Páginas">
              <Boton titulo="Insertar salto de página" onClick={alInsertarSalto}>
                <FileText className="h-4 w-4" /> Salto de página
              </Boton>
            </Grupo>

            <Grupo titulo="Tablas e imágenes">
              <Boton titulo="Insertar tabla 3 × 3" onClick={alInsertarTabla}>
                <Table2 className="h-4 w-4" /> Tabla
              </Boton>
              <Boton titulo="Insertar figura" onClick={() => archivoRef.current?.click()}>
                <ImageIcon className="h-4 w-4" /> Figura
              </Boton>
              <input
                ref={archivoRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={alInsertarImagen}
              />
            </Grupo>

            <Grupo titulo="Referencias">
              <Boton titulo="Abrir el índice del documento" onClick={() => alAbrirPanel("indice")}>
                <ListTree className="h-4 w-4" /> Índice
              </Boton>
              <Boton titulo="Insertar una cita APA" onClick={() => alAbrirPanel("referencias")}>
                <BookOpen className="h-4 w-4" /> Cita
              </Boton>
              <Boton titulo="Actualizar la sección Referencias" onClick={alActualizarBibliografia}>
                <FileText className="h-4 w-4" /> Bibliografía
              </Boton>
            </Grupo>
          </>
        )}

        {pestana === "referencias" && (
          <>
            <Grupo titulo="Citas y bibliografía">
              <Boton titulo="Insertar cita desde la biblioteca" onClick={() => alAbrirPanel("referencias")}>
                <BookOpen className="h-4 w-4" /> Insertar cita
              </Boton>
              <Boton titulo="Administrar la biblioteca APA" onClick={() => alAbrirPanel("referencias")}>
                <Plus className="h-4 w-4" /> Agregar referencia
              </Boton>
              <Boton titulo="Regenerar la sección Referencias" onClick={alActualizarBibliografia}>
                <FileText className="h-4 w-4" /> Actualizar bibliografía
              </Boton>
            </Grupo>

            <Grupo titulo="Estilo de cita">
              <span className="inline-flex h-8 items-center rounded-md border border-slate-200 bg-white px-2.5 text-[12px] text-slate-600">
                APA 7.ª edición
              </span>
            </Grupo>
          </>
        )}

        {pestana === "revisar" && (
          <>
            <Grupo titulo="Comentarios">
              <Boton titulo="Ver comentarios del documento" onClick={() => alAbrirPanel("comentarios")}>
                <MessageSquare className="h-4 w-4" /> Comentarios
              </Boton>
            </Grupo>

            <Grupo titulo="Revisión">
              <Boton
                titulo="Activar o desactivar la revisión ortográfica del navegador"
                activo={ortografiaActiva}
                onClick={alAlternarOrtografia}
              >
                <SpellCheck className="h-4 w-4" /> Ortografía
              </Boton>
              <Boton titulo="Ver el historial de versiones" onClick={() => alAbrirPanel("versiones")}>
                <History className="h-4 w-4" /> Versiones
              </Boton>
            </Grupo>

            <Grupo titulo="Entrega">
              <Boton titulo="Publicar una versión para el cliente" onClick={alPublicar}>
                <Send className="h-4 w-4" /> Publicar versión
              </Boton>
              <Boton titulo="Exportar el documento" onClick={alExportar}>
                <FileDown className="h-4 w-4" /> Exportar
              </Boton>
            </Grupo>
          </>
        )}

        {pestana === "vista" && (
          <>
            <Grupo titulo="Modo">
              <Boton
                titulo="Vista de página A4"
                activo={!modoBorrador}
                onClick={() => alCambiarModo("pagina")}
              >
                <FileText className="h-4 w-4" /> Página
              </Boton>
              <Boton
                titulo="Vista de borrador"
                activo={modoBorrador}
                onClick={() => alCambiarModo("borrador")}
              >
                <PenLine className="h-4 w-4" /> Borrador
              </Boton>
              <Boton titulo="Modo enfoque" onClick={alAlternarEnfoque}>
                <Maximize2 className="h-4 w-4" /> Enfoque
              </Boton>
              <Boton
                titulo="Vista previa limpia (solo lectura, sin paneles ni cintas)"
                onClick={alAlternarVistaPrevia}
              >
                <Eye className="h-4 w-4" /> Vista previa
              </Boton>
            </Grupo>

            <Grupo titulo="Paneles">
              <Boton titulo="Índice, referencias y versiones" onClick={() => alAbrirPanel("indice")}>
                <ListTree className="h-4 w-4" /> Panel lateral
              </Boton>
            </Grupo>

            <Grupo titulo="Zoom">
              <Boton titulo="Alejar" onClick={() => alCambiarZoom(-10)}>
                <Minus className="h-4 w-4" />
              </Boton>
              <span className="inline-flex h-8 w-14 items-center justify-center text-[11.5px] font-medium text-slate-600">
                {zoom} %
              </span>
              <Boton titulo="Acercar" onClick={() => alCambiarZoom(10)}>
                <Plus className="h-4 w-4" />
              </Boton>
            </Grupo>
          </>
        )}
      </div>
    </div>
  );
}
