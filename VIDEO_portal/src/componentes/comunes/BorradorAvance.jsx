import { lazy, Suspense, useRef, useState } from "react";
import { Loader2, Sparkles, Mic, Send, Save, PenLine } from "lucide-react";
import { Tarjeta } from "./Tarjeta";
import {
  enviarMensaje,
  solicitarMejoraRedaccion,
  solicitarTranscripcion,
} from "@/servicios/servicioExpedientePortal";

// TipTap pesa alrededor de 300 KB. Bajarlo solo cuando el tesista va a escribir
// deja la ficha de su expediente ligera y visible de inmediato.
const EditorTextoPortal = lazy(() => import("./EditorTextoPortal"));

const CLAVE_BORRADOR = "cea-portal-borrador-avance";

/** Quita etiquetas para enviar texto legible al chat y a la IA. */
function textoPlanoDesdeHtml(html) {
  return (html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Borrador de avance del tesista (RF-03.3).
 *
 * Editor tipo Word (TipTap) + IA de redacción + transcripción de
 * audios/videos + envío al asesor por el chat. El borrador se guarda
 * en el navegador para no perderlo al recargar.
 */
export default function BorradorAvance() {
  const [html, setHtml] = useState(() => localStorage.getItem(CLAVE_BORRADOR) || "");
  const [ocupado, setOcupado] = useState(null);
  const [aviso, setAviso] = useState(null);
  // Si ya habia un borrador guardado, el editor se abre directo: no tiene
  // sentido esconderle su propio texto guardado y obligarlo a un clic.
  const [editorAbierto, setEditorAbierto] = useState(
    () => Boolean(localStorage.getItem(CLAVE_BORRADOR)),
  );
  const archivoRef = useRef(null);

  async function manejarMejora(instruccion) {
    const texto = textoPlanoDesdeHtml(html);
    if (!texto) {
      setAviso("Escribe primero tu borrador para mejorarlo.");
      return;
    }
    setOcupado(`ia-${instruccion}`);
    setAviso(null);
    try {
      const { texto_mejorado } = await solicitarMejoraRedaccion(texto, instruccion);
      setHtml(`<p>${texto_mejorado}</p>`);
      localStorage.setItem(CLAVE_BORRADOR, `<p>${texto_mejorado}</p>`);
      setAviso("Borrador mejorado con IA. Revísalo antes de enviarlo.");
    } catch (error) {
      setAviso(error.message);
    } finally {
      setOcupado(null);
    }
  }

  async function manejarTranscripcion(evento) {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!archivo) return;
    setOcupado("transcribir");
    setAviso(null);
    try {
      const { texto_transcrito } = await solicitarTranscripcion(archivo);
      const combinado = `${html}<p>${texto_transcrito}</p>`;
      setHtml(combinado);
      localStorage.setItem(CLAVE_BORRADOR, combinado);
      setAviso("Audio/video transcrito y agregado a tu borrador.");
    } catch (error) {
      setAviso(error.message);
    } finally {
      setOcupado(null);
    }
  }

  function manejarGuardar() {
    localStorage.setItem(CLAVE_BORRADOR, html);
    setAviso("Borrador guardado en este navegador.");
  }

  async function manejarEnviar() {
    const texto = textoPlanoDesdeHtml(html);
    if (!texto) {
      setAviso("Tu borrador está vacío.");
      return;
    }
    setOcupado("enviar");
    setAviso(null);
    try {
      await enviarMensaje(`[Borrador de avance] ${texto.slice(0, 1800)}`);
      // El borrador se vacia al enviarlo. Si se dejara, el siguiente "Enviar al
      // asesor" mandaria otra vez lo mismo ya entregado y el texto se iria
      // acumulando ("hola" -> "holageggg"), que es justo lo que confundia.
      setHtml("");
      localStorage.removeItem(CLAVE_BORRADOR);
      setAviso("Borrador enviado a tu asesor. Ya lo puedes ver en Mensajes.");
    } catch (error) {
      setAviso(error.message);
    } finally {
      setOcupado(null);
    }
  }

  const trabajando = ocupado !== null;

  return (
    <Tarjeta className="animate-aparicion-suave p-6">
      <h3 className="font-display text-[15px] font-bold text-foreground">
        Borrador de mi avance
      </h3>
      <p className="mt-1 text-[12.5px] text-muted-foreground">
        Escribe tu capítulo aquí, mejóralo con IA o transcribe un audio, y envíalo a tu
        asesor sin salir del portal.
      </p>

      {editorAbierto ? (
        <>
          <div className="mt-4">
            <Suspense
              fallback={
                <div className="flex items-center justify-center gap-2 rounded-xl border border-border py-10 text-[13px] text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Cargando tu editor...
                </div>
              }
            >
              <EditorTextoPortal
                valorInicial={html}
                alCambiar={setHtml}
                deshabilitado={trabajando}
              />
            </Suspense>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => manejarMejora("mejorar")}
          disabled={trabajando}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {ocupado?.startsWith("ia-") ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          Mejorar con IA
        </button>
        <button
          type="button"
          onClick={() => archivoRef.current?.click()}
          disabled={trabajando}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-[13px] font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
        >
          {ocupado === "transcribir" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Mic className="h-4 w-4" />
          )}
          Transcribir audio/video
        </button>
        <input
          ref={archivoRef}
          type="file"
          className="hidden"
          accept="audio/*,video/*,.mp3,.wav,.m4a,.ogg,.webm,.mp4,.mov,.avi,.mkv"
          onChange={manejarTranscripcion}
        />
        <button
          type="button"
          onClick={manejarGuardar}
          disabled={trabajando}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-[13px] font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          Guardar
        </button>
        <button
          type="button"
          onClick={manejarEnviar}
          disabled={trabajando}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[hsl(var(--brand-gold))] px-3.5 py-2 text-[13px] font-semibold text-[#071b33] transition-colors hover:brightness-95 disabled:opacity-50"
        >
          {ocupado === "enviar" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Enviar al asesor
        </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setEditorAbierto(true)}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/40 px-4 py-6 text-[13px] font-semibold text-primary transition hover:border-primary/40 hover:bg-secondary"
        >
          <PenLine className="h-4 w-4" />
          Escribir mi capítulo aquí
        </button>
      )}

      {aviso && <p className="mt-3 text-[13px] text-muted-foreground">{aviso}</p>}
    </Tarjeta>
  );
}
