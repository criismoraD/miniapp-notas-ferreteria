import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Loader2,
  Replace,
  TextCursorInput,
  WrapText,
  X,
} from "lucide-react";
import { cn } from "@/lib/utilidades";
import {
  extraerMensajeDeError,
  importarDocumentoWord,
} from "@/servicios/servicioEditorTesisPortal";

/**
 * Modal para subir un Word (.docx) y traerlo al editor.
 *
 * Vive aparte de la pagina del editor (AGENTS.md §3.2: cero archivos
 * monoliticos). El componente hace la peticion y avisa al padre con el
 * resultado; quien decide como aplicar el contenido es `EditorTesisAsesor`,
 * porque solo el sabe donde esta el cursor.
 */

const MODOS = [
  {
    clave: "INSERTAR_EN_POSICION",
    titulo: "Añadir donde está mi cursor",
    descripcion:
      "Inserta los capítulos del Word en el punto exacto donde estás redactando.",
    Icono: TextCursorInput,
  },
  {
    clave: "ANEXAR_AL_FINAL",
    titulo: "Añadir al final del documento",
    descripcion: "Suma todo el Word después de lo que ya tienes escrito.",
    Icono: WrapText,
  },
  {
    clave: "REEMPLAZAR_BORRADOR",
    titulo: "Reemplazar todo el borrador actual",
    descripcion:
      "Antes de reemplazar se guarda un borrador privado con el texto que tenías, para que no se pierda nada.",
    Icono: Replace,
  },
];

const TAMANO_MAXIMO_BYTES = 25 * 1024 * 1024;

export function ModalImportarWord({ abierto, documentoId, alCerrar, alTerminar }) {
  const entradaRef = useRef(null);
  const [archivo, setArchivo] = useState(null);
  const [modo, setModo] = useState("INSERTAR_EN_POSICION");
  const [arrastrando, setArrastrando] = useState(false);
  const [importando, setImportando] = useState(false);
  const [error, setError] = useState(null);

  if (!abierto) return null;

  function reiniciar() {
    setArchivo(null);
    setError(null);
    setModo("INSERTAR_EN_POSICION");
  }

  function cerrar() {
    if (importando) return;
    reiniciar();
    alCerrar();
  }

  function aceptarArchivo(nuevo) {
    setError(null);
    if (!nuevo) return;
    if (!nuevo.name.toLowerCase().endsWith(".docx")) {
      setError("Solo se aceptan archivos de Word con extensión .docx.");
      return;
    }
    if (nuevo.size > TAMANO_MAXIMO_BYTES) {
      setError("El archivo supera el límite de 25 MB.");
      return;
    }
    setArchivo(nuevo);
  }

  async function importar() {
    if (!archivo || importando) return;
    setError(null);
    setImportando(true);
    try {
      const resultado = await importarDocumentoWord(documentoId, archivo, modo);
      await alTerminar(resultado);
      reiniciar();
      alCerrar();
    } catch (excepcion) {
      setError(extraerMensajeDeError(excepcion));
    } finally {
      setImportando(false);
    }
  }

  const tamanoMb = archivo ? (archivo.size / (1024 * 1024)).toFixed(1) : null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#071b33]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-importar-word"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-[#071739] via-[#0F265C] to-[#1E3A8A] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/20 text-[#EAB308]">
              <FileUp className="h-4 w-4" />
            </span>
            <div>
              <h2 id="titulo-importar-word" className="font-display text-sm font-bold leading-tight">
                Subir un documento Word
              </h2>
              <p className="text-[11px] text-[#F3E5AB]">
                Se convierte a texto editable con títulos, tablas e imágenes
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={cerrar}
            disabled={importando}
            className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-40"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto p-5">
          {/* Zona de arrastre */}
          <div
            onDragOver={(evento) => {
              evento.preventDefault();
              setArrastrando(true);
            }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={(evento) => {
              evento.preventDefault();
              setArrastrando(false);
              aceptarArchivo(evento.dataTransfer.files?.[0]);
            }}
            className={cn(
              "rounded-xl border-2 border-dashed p-6 text-center transition-colors",
              arrastrando
                ? "border-[#D4AF37] bg-[#D4AF37]/10"
                : "border-slate-300 bg-slate-50/60",
            )}
          >
            <FileUp className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-700">
              Arrastra tu archivo aquí o elígelo desde tu equipo
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Formato .docx · máximo 25 MB
            </p>
            <button
              type="button"
              onClick={() => entradaRef.current?.click()}
              className="mt-3 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              Seleccionar archivo
            </button>
            <input
              ref={entradaRef}
              type="file"
              accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(evento) => aceptarArchivo(evento.target.files?.[0])}
            />
            {archivo && (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {archivo.name} · {tamanoMb} MB
              </p>
            )}
          </div>

          {/* Modo de importación */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              ¿Cómo quieres agregarlo?
            </p>
            <div className="space-y-2">
              {MODOS.map(({ clave, titulo, descripcion, Icono }) => (
                <button
                  key={clave}
                  type="button"
                  onClick={() => setModo(clave)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                    modo === clave
                      ? "border-[#0F265C] bg-blue-50/70 ring-1 ring-[#0F265C]/20"
                      : "border-slate-200 bg-white hover:bg-slate-50",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      modo === clave
                        ? "bg-[#0F265C] text-white"
                        : "bg-slate-100 text-slate-500",
                    )}
                  >
                    <Icono className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-bold text-slate-800">
                      {titulo}
                    </span>
                    <span className="block text-[11.5px] leading-snug text-slate-500">
                      {descripcion}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          {modo === "REEMPLAZAR_BORRADOR" && (
            <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11.5px] text-amber-800">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                El borrador actual se guardará como versión privada antes de
                reemplazarse. Podrás recuperarlo desde el panel de versiones.
              </span>
            </p>
          )}

          {error && (
            <p className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={cerrar}
            disabled={importando}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={importar}
            disabled={!archivo || importando}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0F265C] to-[#1E3A8A] px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {importando ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileUp className="h-3.5 w-3.5 text-[#D4AF37]" />
            )}
            {importando ? "Importando..." : "Importar Word"}
          </button>
        </footer>
      </div>
    </div>
  );
}
