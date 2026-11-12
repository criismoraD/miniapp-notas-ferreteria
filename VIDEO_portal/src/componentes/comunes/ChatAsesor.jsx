/**
 * Chat del cliente con su asesor (RF-03.3 del SRS).
 *
 * Sustituye al WhatsApp personal: la conversacion queda dentro del expediente,
 * asociada al proyecto y solo la ven el cliente y su asesor.
 *
 * Vive en su PROPIA PAGINA (ruta /mensajes) y no dentro de "Mi Expediente":
 * es una pantalla de trabajo con hilo largo, y encajarla al final de la ficha
 * obligaba a hacer scroll para volver a usarla.
 *
 * Detalle de la burbuja: al estilo de WhatsApp, lo que escribes sale a la
 * derecha y lo del otro a la izquierda. El color de la burbuja propia depende
 * del rol de quien mira (azul marino para el asesor, azul corporativo para el cliente),
 * de modo que las dos vistas del mismo hilo se leen distinto y sin confusion.
 * No se manda ningun identificador de expediente; el backend resuelve siempre
 * la conversacion del usuario autenticado.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Loader2,
  Send,
  AlertCircle,
  Lock,
  Paperclip,
  Download,
  FileText,
  X,
  Pencil,
  Trash2,
  Search,
  Check,
  Sparkles,
  CheckCircle2,
  ListChecks,
  Bot,
  UploadCloud,
  Image as IconoImagen,
  Mic,
  MicOff,
  Volume2,
  Square,
  Play,
  Pause,
} from "lucide-react";
import {
  listarMensajes,
  enviarMensaje,
  enviarArchivo,
  descargarArchivo,
  editarMensaje,
  eliminarMensaje,
  obtenerResumenIaChatCliente,
  obtenerCredencialesTiempoRealChat,
} from "@/servicios/servicioExpedientePortal";
import {
  listarMensajesDeProyecto,
  enviarMensajeAProyecto,
  enviarArchivoAProyecto,
  descargarArchivoDeProyecto,
  editarMensajeDeProyecto,
  eliminarMensajeDeProyecto,
  obtenerResumenIaChatAsesor,
  obtenerCredencialesTiempoRealDeProyecto,
  promoverArchivoAOficial,
} from "@/servicios/servicioAsesorPortal";
import { useAutenticacionPortal } from "@/contexto/ContextoAutenticacionPortal";
import { ESTADO_TIEMPO_REAL, useTiempoReal } from "@/hooks/useTiempoReal";

const MAXIMO_LARGO = 2000;

/**
 * Como se escribe el rol en la burbuja.
 *
 * El backend lo manda ya en Castellano ("CLIENTE", "ASESOR", "COORDINACION") en
 * `servicio_chat_expediente.rol_amigable`. Antes solo se miraba si era
 * COORDINACION y cualquier otro valor caia en "Asesor", asi que el propio
 * mensaje del cliente aparecia rotulado como si lo hubiera escrito el asesor.
 */
const ETIQUETAS_DE_ROL = {
  CLIENTE: "Cliente",
  ASESOR: "Asesor",
  COORDINACION: "Coordinacion",
};

function etiquetaDeRol(autorRol) {
  return ETIQUETAS_DE_ROL[autorRol] ?? "Participante";
}

/**
 * Respuestas rápidas: atajos de texto para no escribir lo mismo mil veces.
 *
 * El asesor repite "adjunto tu capítulo", "corrígelo y mándalo de nuevo"... y el
 * cliente repite "¿cuándo me lo entregan?". Solo se rellenan el cuadro de
 * escritura: nadie envía sin revisar.
 */
const RESPUESTAS_RAPIDAS_POR_ROL = {
  ROLE_ADVISOR: [
    "Adjunta tu capítulo y lo reviso esta misma semana.",
    "Corrige lo marcado y mándamelo de nuevo, por favor.",
    "Estoy revisando tu entrega, te aviso hoy mismo.",
    "¿Puedes subir el archivo en Word? En PDF no veo los comentarios.",
  ],
  ROLE_CLIENT: [
    "¿En qué fecha me entregan la tesis?",
    "¿Puedes revisar otra vez mi último capítulo?",
    "Gracias, lo envío ahora mismo.",
    "¿Qué me falta para la entrega final?",
  ],
};

/** "14:32" o "12 sept 14:32" si no es de hoy. */
function formatearHora(fechaIso) {
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return "";
  const hoy = new Date();
  const esHoy = fecha.toDateString() === hoy.toDateString();
  return esHoy
    ? fecha.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })
    : fecha.toLocaleDateString("es-PE", { day: "2-digit", month: "short" }) +
        " " +
        fecha.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
}

/** "2.4 MB" o "860 KB": los pesos en bytes no le sirven de nada al usuario. */
function formatearTamano(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** "0:47" para un segundo concreto; sirve para posicion y duracion. */
function formatearTiempoAudio(segundos) {
  if (!Number.isFinite(segundos) || segundos <= 0) return "0:00";
  const total = Math.floor(segundos);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * Reproductor compacto de nota de voz, al estilo de WhatsApp.
 *
 * Sin descarga, sin nombre de archivo ni tamano: solo play/pause, una barra
 * de progreso tocable y la velocidad (1x, 1.5x y 2x) para escuchar notas
 * largas sin aguantarlas todas. Los estilos se apoyan en la burbuja (propio
 * u ajeno) para integrarse en cualquier color.
 */
function ReproductorNotaDeVoz({ url, propio }) {
  const referencia = useRef(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [posicion, setPosicion] = useState(0);
  const [duracion, setDuracion] = useState(0);
  const [velocidad, setVelocidad] = useState(1);

  useEffect(() => {
    const audio = referencia.current;
    if (!audio) return undefined;
    const alActualizar = () => setPosicion(audio.currentTime);
    const alCargarMetadatos = () =>
      setDuracion(Number.isFinite(audio.duration) ? audio.duration : 0);
    const alTerminar = () => {
      audio.currentTime = 0;
      setPosicion(0);
      setReproduciendo(false);
    };
    audio.addEventListener("timeupdate", alActualizar);
    audio.addEventListener("loadedmetadata", alCargarMetadatos);
    audio.addEventListener("ended", alTerminar);
    return () => {
      audio.removeEventListener("timeupdate", alActualizar);
      audio.removeEventListener("loadedmetadata", alCargarMetadatos);
      audio.removeEventListener("ended", alTerminar);
      audio.pause();
    };
  }, [url]);

  const alternar = () => {
    const audio = referencia.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
      setReproduciendo(true);
    } else {
      audio.pause();
      setReproduciendo(false);
    }
  };

  const cambiarVelocidad = () => {
    const siguiente = velocidad === 1 ? 1.5 : velocidad === 1.5 ? 2 : 1;
    setVelocidad(siguiente);
    const audio = referencia.current;
    if (audio) audio.playbackRate = siguiente;
  };

  const buscarEn = (evento) => {
    const audio = referencia.current;
    if (!audio || !duracion) return;
    const rect = evento.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (evento.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duracion;
    setPosicion(audio.currentTime);
  };

  const progreso = duracion > 0 ? (posicion / duracion) * 100 : 0;
  const claseBoton = propio
    ? "bg-white/25 text-white hover:bg-white/35"
    : "bg-primary text-primary-foreground hover:opacity-90";
  const pista = propio ? "bg-white/25" : "bg-slate-300/80";
  const relleno = propio ? "bg-white" : "bg-primary";
  const textoSecundario = propio ? "text-white/80" : "text-muted-foreground";
  const bordeVelocidad = propio
    ? "border-white/35 text-white/90 hover:bg-white/15"
    : "border-slate-300 text-slate-600 hover:bg-slate-100";

  return (
    <div className="flex w-52 items-center gap-2.5 sm:w-60">
      <button
        type="button"
        onClick={alternar}
        aria-label={reproduciendo ? "Pausar nota de voz" : "Reproducir nota de voz"}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${claseBoton}`}
      >
        {reproduciendo ? (
          <Pause className="h-4 w-4 fill-current" />
        ) : (
          <Play className="h-4 w-4 translate-x-[1px] fill-current" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={buscarEn}
          aria-label="Buscar en la nota de voz"
          title="Toca para avanzar o retroceder"
          className={`relative block h-1.5 w-full cursor-pointer overflow-hidden rounded-full ${pista}`}
        >
          <span
            className={`absolute inset-y-0 left-0 rounded-full transition-[width] duration-75 ${relleno}`}
            style={{ width: `${progreso}%` }}
          />
        </button>
        <p className={`mt-1 font-mono text-[10.5px] leading-none tabular-nums ${textoSecundario}`}>
          {formatearTiempoAudio(posicion)} / {formatearTiempoAudio(duracion)}
        </p>
      </div>
      <button
        type="button"
        onClick={cambiarVelocidad}
        aria-label="Cambiar velocidad de reproducción"
        title="Velocidad de reproducción"
        className={`h-6 w-8 shrink-0 rounded-full border text-[10px] font-bold transition ${bordeVelocidad}`}
      >
        {velocidad}x
      </button>
      {/* Elemento oculto: la interfaz manda sobre el. El preload metadata trae la duracion. */}
      <audio ref={referencia} src={url} preload="metadata" className="hidden" />
    </div>
  );
}

const EXTENSIONES_IMAGEN = ["png", "jpg", "jpeg", "webp", "gif"];
const EXTENSIONES_AUDIO = ["mp3", "wav", "ogg", "webm", "m4a"];

/** Icono segun el tipo de archivo, para que se distinga de un vistazo. */
function IconoDeArchivo({ extension }) {
  const ext = (extension || "").toLowerCase();
  if (EXTENSIONES_IMAGEN.includes(ext)) {
    return <span className="text-[10px] font-bold uppercase">IMG</span>;
  }
  if (EXTENSIONES_AUDIO.includes(ext)) {
    return <Volume2 className="h-4 w-4" />;
  }
  return <FileText className="h-4 w-4" />;
}

/** Tarjeta del archivo dentro de la burbuja, con descarga autenticada y audio inline. */
function Adjunto({ mensaje, propio, alDescargar, alPublicarOficial }) {
  const descargar = alDescargar ?? descargarArchivo;
  const [urlTemporal, setUrlTemporal] = useState(null);
  const [falloVistaPrevia, setFalloVistaPrevia] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const [error, setError] = useState(null);

  const esImagen =
    EXTENSIONES_IMAGEN.includes((mensaje.archivo_extension || "").toLowerCase()) &&
    mensaje.archivo_previsualizable;
  const esAudio =
    EXTENSIONES_AUDIO.includes((mensaje.archivo_extension || "").toLowerCase()) &&
    mensaje.archivo_previsualizable;
  // Se pide el archivo si es imagen o audio previsualizable.
  useEffect(() => {
    if (!esImagen && !esAudio) return undefined;
    let vigente = true;
    let creada = null;
    setFalloVistaPrevia(false);
    descargar(mensaje.id)
      .then((url) => {
        creada = url;
        if (vigente) setUrlTemporal(url);
      })
      .catch(() => {
        // Si no carga la vista previa, se muestra el aviso (o la tarjeta de descarga).
        if (vigente) setFalloVistaPrevia(true);
      });
    return () => {
      vigente = false;
      if (creada) URL.revokeObjectURL(creada);
    };
  }, [esImagen, esAudio, mensaje.id, descargar]);

  const manejarDescarga = useCallback(async () => {
    setDescargando(true);
    setError(null);
    try {
      const url = await descargar(mensaje.id);
      // Al bajar el blob se pierde la cabecera Content-Disposition del backend,
      // asi que el nombre de descarga se toma del propio mensaje.
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = mensaje.archivo_nombre || "archivo";
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
      // Se revoca unos ms despues: si se hace antes, el navegador todavia no
      // ha leido el blob y la descarga llega vacia.
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (errorDeDescarga) {
      setError(errorDeDescarga.message);
    } finally {
      setDescargando(false);
    }
  }, [mensaje.id, mensaje.archivo_nombre, descargar]);

  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-current/15 bg-black/5">
      {esImagen && urlTemporal && (
        <img
          src={urlTemporal}
          alt={mensaje.archivo_nombre || "Archivo adjunto"}
          className="max-h-56 w-full cursor-zoom-in object-cover"
          onClick={manejarDescarga}
        />
      )}
      {/* Una nota de voz se muestra SOLO como reproductor: sin nombre de
          archivo, sin peso, sin boton de descarga. */}
      {esAudio ? (
        <div className="px-3 py-2.5">
          {urlTemporal ? (
            <ReproductorNotaDeVoz url={urlTemporal} propio={propio} />
          ) : falloVistaPrevia ? (
            <p
              className={`text-[11.5px] ${
                propio ? "text-white/75" : "text-muted-foreground"
              }`}
            >
              No se pudo cargar la nota de voz.
            </p>
          ) : (
            <span
              className={`flex items-center gap-2 text-[11.5px] ${
                propio ? "text-white/75" : "text-muted-foreground"
              }`}
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Cargando audio…
            </span>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2.5 px-3 py-2">
          <span className={propio ? "text-primary-foreground/80" : "text-primary"}>
            <IconoDeArchivo extension={mensaje.archivo_extension} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold">
              {mensaje.archivo_nombre || "Archivo"}
            </p>
          {mensaje.archivo_tamano ? (
            <p
              className={
                propio
                  ? "text-[10.5px] text-primary-foreground/65"
                  : "text-[10.5px] text-muted-foreground"
              }
            >
              {formatearTamano(mensaje.archivo_tamano)}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={manejarDescarga}
          disabled={descargando}
          aria-label={`Descargar ${mensaje.archivo_nombre || "archivo"}`}
          className={
            propio
              ? "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 text-primary-foreground transition hover:bg-white/30 disabled:opacity-50"
              : "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          }
        >
          {descargando ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
        </button>
        </div>
      )}
      {error && <p className="px-3 pb-2 text-[11px] text-destructive">{error}</p>}

      {/* Solo el asesor puede marcar un adjunto del hilo como avance oficial.
          El archivo no se vuelve a subir: el backend copia los bytes a una
          clave inmutable y el original sigue disponible en el baúl.
          Los audios (notas de voz) no son avances oficiales: son conversacion. */}
      {alPublicarOficial && !esAudio && (
        <button
          type="button"
          onClick={() => alPublicarOficial(mensaje)}
          className="flex w-full items-center justify-center gap-1.5 border-t border-current/15 px-3 py-1.5 text-[11px] font-semibold transition hover:bg-black/10"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Marcar como avance oficial
        </button>
      )}
    </div>
  );
}

/**
 * Una burbuja del hilo, con la forma de una conversacion de WhatsApp.
 *
 * `propio` decide el lado (derecha) y el color: el rol de quien mira elige la
 * paleta, no el del autor del mensaje. Asi el cliente ve lo suyo en azul y el
 * asesor lo suyo en azul marino; el del otro siempre en gris neutro, para que
 * se distinga de un vistazo sin tener que leer la etiqueta.
 */
function Burbuja({
  mensaje,
  propio,
  rolPropio,
  alDescargar,
  alPublicarOficial,
  editando,
  alEmpezarEdicion,
  alGuardarEdicion,
  alCancelarEdicion,
  alBorrar,
}) {
  // El triangulito de la esquina inferior es el "rabito" de WhatsApp: se hace
  // con bordes, sin imagenes, y en el mismo color que la burbuja.
  const clasePropia =
    "relative max-w-[82%] rounded-2xl rounded-br-[6px] px-3.5 py-2.5 text-white shadow-sm " +
    "after:absolute after:-right-[6px] after:bottom-0 after:h-0 after:w-0 after:content-[''] " +
    "after:border-b-[10px] after:border-t-[10px] after:border-b-transparent after:border-t-transparent ";
  const claseAjena =
    "relative max-w-[82%] rounded-2xl rounded-bl-[6px] border border-border px-3.5 py-2.5 " +
    "text-foreground shadow-sm " +
    "after:absolute after:-left-[6px] after:bottom-0 after:h-0 after:w-0 after:content-[''] " +
    "after:border-b-[10px] after:border-t-[10px] after:border-b-transparent after:border-t-transparent ";

  const claseBurbuja = propio
    ? rolPropio === "ROLE_ADVISOR"
      ? clasePropia +
        "bg-[hsl(var(--chat-propio-asesor))] after:border-l-[10px] after:border-l-[hsl(var(--chat-propio-asesor))]"
      : clasePropia +
        "bg-[hsl(var(--chat-propio-cliente))] after:border-l-[10px] after:border-l-[hsl(var(--chat-propio-cliente))]"
    : claseAjena +
      "bg-[hsl(var(--chat-ajeno))] after:border-r-[10px] after:border-r-[hsl(var(--chat-ajeno))]";

  return (
    <div className={`group flex ${propio ? "justify-end" : "justify-start"}`}>
      <div className={claseBurbuja}>
        {!propio && (
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-primary">
            {etiquetaDeRol(mensaje.autor_rol)}
            {mensaje.autor_nombre ? ` \u00b7 ${mensaje.autor_nombre}` : ""}
          </p>
        )}

        {editando ? (
          <EditorDeMensaje
            mensaje={mensaje}
            alGuardar={alGuardarEdicion}
            alCancelar={alCancelarEdicion}
          />
        ) : (
          <>
            {mensaje.contenido && (
              <p className="whitespace-pre-wrap break-words text-[13.5px] leading-relaxed">
                {mensaje.contenido}
              </p>
            )}
            {mensaje.tiene_archivo && (
              <Adjunto
                mensaje={mensaje}
                propio={propio}
                alDescargar={alDescargar}
                alPublicarOficial={alPublicarOficial}
              />
            )}
          </>
        )}

        <div className="mt-1 flex items-center justify-end gap-2">
          <p
            className={
              propio
                ? "text-[10.5px] text-white/70"
                : "text-[10.5px] text-muted-foreground"
            }
          >
            {formatearHora(mensaje.created_at)}
            {mensaje.editado && !editando ? " \u00b7 editado" : ""}
          </p>
          {/* Solo lo propio se puede corregir: el boton aparece al pasar el mouse
              y se queda fijo si se pulsa, para que también funcione en celular. */}
          {propio && !editando && (
            <span className="hidden shrink-0 items-center gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100 sm:flex">
              {mensaje.contenido && (
                <button
                  type="button"
                  onClick={alEmpezarEdicion}
                  title="Corregir mensaje"
                  aria-label="Corregir mensaje"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-white/80 hover:bg-white/20"
                >
                  <Pencil className="h-3 w-3" />
                </button>
              )}
              <button
                type="button"
                onClick={alBorrar}
                title="Borrar mensaje"
                aria-label="Borrar mensaje"
                className="flex h-6 w-6 items-center justify-center rounded-md text-white/80 hover:bg-white/20"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** Cuadro para corregir el texto de un mensaje ya enviado. */
function EditorDeMensaje({ mensaje, alGuardar, alCancelar }) {
  const [texto, setTexto] = useState(mensaje.contenido ?? "");
  const [guardando, setGuardando] = useState(false);

  return (
    <div className="min-w-[220px]">
      <textarea
        value={texto}
        onChange={(evento) => setTexto(evento.target.value.slice(0, MAXIMO_LARGO))}
        rows={3}
        autoFocus
        className="w-full resize-none rounded-lg border border-white/30 bg-black/15 px-2.5 py-2 text-[13.5px] text-white placeholder:text-white/50 focus:border-white/60 focus:outline-none"
      />
      <div className="mt-1.5 flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={alCancelar}
          disabled={guardando}
          className="rounded-md px-2 py-1 text-[11.5px] font-semibold text-white/85 hover:bg-white/15"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={async () => {
            setGuardando(true);
            await alGuardar(texto.trim());
            setGuardando(false);
          }}
          disabled={guardando || !texto.trim()}
          className="flex items-center gap-1 rounded-md bg-white/90 px-2.5 py-1 text-[11.5px] font-bold text-[#0b2545] hover:bg-white disabled:opacity-50"
        >
          {guardando ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Check className="h-3 w-3" />
          )}
          Guardar
        </button>
      </div>
    </div>
  );
}

/**
 * Clasifica el archivo por extensión para mostrar el badge o icono correspondiente.
 */
function obtenerDetalleArchivo(nombreArchivo = "", tipoMime = "") {
  const nombre = (nombreArchivo || "").toLowerCase();
  const mime = (tipoMime || "").toLowerCase();
  if (mime.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/.test(nombre)) {
    return {
      tipo: "IMAGEN",
      etiqueta: "IMG",
      colorBadge: "bg-purple-100 text-purple-800 border-purple-200",
      esImagen: true,
    };
  }
  if (/\.(docx?|odt|rtf)$/.test(nombre)) {
    return {
      tipo: "WORD",
      etiqueta: "Word",
      colorBadge: "bg-blue-100 text-blue-800 border-blue-200",
      esImagen: false,
    };
  }
  if (/\.pdf$/.test(nombre)) {
    return {
      tipo: "PDF",
      etiqueta: "PDF",
      colorBadge: "bg-rose-100 text-rose-800 border-rose-200",
      esImagen: false,
    };
  }
  if (/\.(xlsx?|ods|csv)$/.test(nombre)) {
    return {
      tipo: "EXCEL",
      etiqueta: "Excel",
      colorBadge: "bg-emerald-100 text-emerald-800 border-emerald-200",
      esImagen: false,
    };
  }
  if (/\.(pptx?|odp)$/.test(nombre)) {
    return {
      tipo: "POWERPOINT",
      etiqueta: "PPT",
      colorBadge: "bg-amber-100 text-amber-800 border-amber-200",
      esImagen: false,
    };
  }
  if (mime.startsWith("audio/") || /\.(mp3|wav|ogg|webm|m4a)$/.test(nombre)) {
    return {
      tipo: "AUDIO",
      etiqueta: "AUDIO",
      colorBadge: "bg-indigo-100 text-indigo-800 border-indigo-200",
      esAudio: true,
      esImagen: false,
    };
  }
  if (/\.(zip|rar|7z)$/.test(nombre)) {
    return {
      tipo: "COMPRIMIDO",
      etiqueta: "ZIP",
      colorBadge: "bg-slate-100 text-slate-800 border-slate-200",
      esImagen: false,
    };
  }
  return {
    tipo: "DOCUMENTO",
    etiqueta: "DOC",
    colorBadge: "bg-slate-100 text-slate-800 border-slate-200",
    esImagen: false,
  };
}

export default function ChatAsesor({
  miId,
  compacto = false,
  proyectoId = null,
  sinAsesor = false,
  textoInicial = "",
}) {
  const { usuario } = useAutenticacionPortal();
  // El backend ya devuelve el id del propio usuario con cada login; si la pagina
  // se lo pasa, ese gana. Sin este id NINGUN mensaje se reconoce como propio y
  // todo el hilo se dibuja a la izquierda, como si lo hubiera escrito el otro.
  const idPropio = miId ?? usuario?.id;
  // El rol de quien mira fija el color de su burbuja, no el del autor.
  const rolPropio = usuario?.rol;

  // Con proyectoId el hilo es el de ESE proyecto de mi cartera (asesor);
  // sin él, el hilo único del cliente autenticado. El backend verifica el
  // acceso en ambos casos.
  const alListar = useCallback(
    () => (proyectoId ? listarMensajesDeProyecto(proyectoId) : listarMensajes()),
    [proyectoId],
  );
  const alEnviar = useCallback(
    (cuerpo) =>
      proyectoId ? enviarMensajeAProyecto(proyectoId, cuerpo) : enviarMensaje(cuerpo),
    [proyectoId],
  );
  const alEnviarArchivo = useCallback(
    (archivoElegido, cuerpo, alProgresar) =>
      proyectoId
        ? enviarArchivoAProyecto(proyectoId, archivoElegido, cuerpo, alProgresar)
        : enviarArchivo(archivoElegido, cuerpo, alProgresar),
    [proyectoId],
  );
  const alDescargar = useCallback(
    (mensajeId) =>
      proyectoId
        ? descargarArchivoDeProyecto(proyectoId, mensajeId)
        : descargarArchivo(mensajeId),
    [proyectoId],
  );
  const alEditar = useCallback(
    (mensajeId, contenido) =>
      proyectoId
        ? editarMensajeDeProyecto(proyectoId, mensajeId, contenido)
        : editarMensaje(mensajeId, contenido),
    [proyectoId],
  );
  const alEliminar = useCallback(
    (mensajeId) =>
      proyectoId
        ? eliminarMensajeDeProyecto(proyectoId, mensajeId)
        : eliminarMensaje(mensajeId),
    [proyectoId],
  );
  // Las credenciales las emite el backend ya acotadas al hilo que este usuario
  // puede ver: el asesor, al de SU proyecto; el cliente, al de su expediente.
  const alObtenerCredencialesTiempoReal = useCallback(
    () =>
      proyectoId
        ? obtenerCredencialesTiempoRealDeProyecto(proyectoId)
        : obtenerCredencialesTiempoRealChat(),
    [proyectoId],
  );

  const [mensajes, setMensajes] = useState([]);
  const [texto, setTexto] = useState(textoInicial || "");
  const [archivo, setArchivo] = useState(null);
  const [vistaPreviaImagen, setVistaPreviaImagen] = useState(null);
  const [progresoSubida, setProgresoSubida] = useState(0);
  const [arrastrando, setArrastrando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [resumenIa, setResumenIa] = useState(null);
  const [cargandoResumen, setCargandoResumen] = useState(false);
  const [mostrarModalResumen, setMostrarModalResumen] = useState(false);
  const [mostrarPlantillas, setMostrarPlantillas] = useState(false);

  // Los eventos llegan ya filtrados por canal: aqui solo se aplican al hilo.
  // El remitente tambien recibe su propio mensaje (lo difunde el servidor), por
  // eso se deduplica por id antes de anadir.
  const alRecibirEventoTiempoReal = useCallback(({ evento, datos }) => {
    if (!datos) return;
    if (evento === "mensaje_nuevo" && datos.mensaje) {
      setMensajes((previos) =>
        previos.some((m) => m.id === datos.mensaje.id)
          ? previos
          : [...previos, datos.mensaje],
      );
    } else if (evento === "mensaje_editado" && datos.mensaje) {
      setMensajes((previos) =>
        previos.map((m) =>
          m.id === datos.mensaje.id ? { ...m, ...datos.mensaje } : m,
        ),
      );
    } else if (evento === "mensaje_eliminado" && datos.mensaje_id) {
      setMensajes((previos) =>
        previos.filter((m) => m.id !== datos.mensaje_id),
      );
    } else if (evento === "chat_limpiado") {
      setMensajes([]);
    }
  }, []);

  const estadoTiempoReal = useTiempoReal({
    obtenerCredenciales: alObtenerCredencialesTiempoReal,
    alEvento: alRecibirEventoTiempoReal,
    clave: proyectoId ?? "cliente",
  });

  // Estados para notas de voz
  const [grabandoAudio, setGrabandoAudio] = useState(false);
  const [segundosGrabacion, setSegundosGrabacion] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerGrabacionRef = useRef(null);
  const streamMicrofonoRef = useRef(null);

  // Precargar texto si llega por props (ej. desde el visor de tesis)
  useEffect(() => {
    if (textoInicial) {
      setTexto((prev) => (prev ? prev : textoInicial));
    }
  }, [textoInicial]);

  const arrastrandoRef = useRef(0);

  const detenerStreamMicrofono = useCallback(() => {
    if (streamMicrofonoRef.current) {
      streamMicrofonoRef.current.getTracks().forEach((track) => track.stop());
      streamMicrofonoRef.current = null;
    }
    if (timerGrabacionRef.current) {
      window.clearInterval(timerGrabacionRef.current);
      timerGrabacionRef.current = null;
    }
  }, []);

  const cancelarGrabacionAudio = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignorar si ya está detenido
      }
    }
    detenerStreamMicrofono();
    setGrabandoAudio(false);
    setSegundosGrabacion(0);
    audioChunksRef.current = [];
  }, [detenerStreamMicrofono]);

  const detenerYGuardarAudio = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === "inactive") return;

    recorder.onstop = () => {
      detenerStreamMicrofono();
      // El navegador elige el formato real (Chrome/Firefox: webm u ogg): se
      // usa tal cual para que la nota se reproduzca en cualquier navegador.
      const tipoReal = recorder.mimeType || "audio/webm";
      const extensionPorTipo = {
        "audio/webm": "webm",
        "audio/ogg": "ogg",
        "audio/mp4": "m4a",
        "audio/mpeg": "mp3",
        "audio/wav": "wav",
      };
      const tipoBase = tipoReal.split(";")[0].trim().toLowerCase();
      const extension = extensionPorTipo[tipoBase] || "webm";
      const audioBlob = new Blob(audioChunksRef.current, { type: tipoBase });
      const fecha = new Date();
      const nombreAudio = `nota_voz_${fecha.getHours()}h${fecha.getMinutes()}m.${extension}`;
      const archivoAudio = new File([audioBlob], nombreAudio, { type: tipoBase });
      validarYAsignarArchivo(archivoAudio);
      setGrabandoAudio(false);
      setSegundosGrabacion(0);
      audioChunksRef.current = [];
    };

    try {
      recorder.stop();
    } catch {
      // Ignorar si falla al detener
    }
  }, [detenerStreamMicrofono]);

  const iniciarGrabacionAudio = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Tu navegador no soporta grabación directa de audio.");
        return;
      }
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamMicrofonoRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (evento) => {
        if (evento.data && evento.data.size > 0) {
          audioChunksRef.current.push(evento.data);
        }
      };

      mediaRecorder.start(200);
      setGrabandoAudio(true);
      setSegundosGrabacion(0);

      timerGrabacionRef.current = window.setInterval(() => {
        setSegundosGrabacion((prev) => {
          if (prev >= 180) {
            detenerYGuardarAudio();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      setError("No se pudo acceder al micrófono: " + (err.message || "Permiso denegado."));
    }
  }, [detenerYGuardarAudio]);

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      detenerStreamMicrofono();
    };
  }, [detenerStreamMicrofono]);

  function validarYAsignarArchivo(elegido) {
    if (!elegido) return;
    if (elegido.size > 20 * 1024 * 1024) {
      setError("El archivo supera el tamaño máximo permitido de 20 MB.");
      return;
    }
    if (vistaPreviaImagen) {
      URL.revokeObjectURL(vistaPreviaImagen);
      setVistaPreviaImagen(null);
    }
    if (elegido.type?.startsWith("image/")) {
      setVistaPreviaImagen(URL.createObjectURL(elegido));
    }
    setArchivo(elegido);
    setError(null);
  }

  function quitarArchivo() {
    if (vistaPreviaImagen) {
      URL.revokeObjectURL(vistaPreviaImagen);
      setVistaPreviaImagen(null);
    }
    setArchivo(null);
    setProgresoSubida(0);
  }

  function elegirArchivo(evento) {
    const elegido = evento.target.files?.[0] ?? null;
    if (!elegido) return;
    validarYAsignarArchivo(elegido);
    evento.target.value = "";
  }

  function manejarPegado(evento) {
    const archivosPegados = evento.clipboardData?.files;
    if (archivosPegados && archivosPegados.length > 0) {
      const primerArchivo = archivosPegados[0];
      validarYAsignarArchivo(primerArchivo);
    }
  }

  useEffect(() => {
    return () => {
      if (vistaPreviaImagen) {
        URL.revokeObjectURL(vistaPreviaImagen);
      }
    };
  }, [vistaPreviaImagen]);

  function manejarDragEnter(evento) {
    evento.preventDefault();
    arrastrandoRef.current += 1;
    if (evento.dataTransfer?.items && evento.dataTransfer.items.length > 0) {
      setArrastrando(true);
    }
  }

  function manejarDragLeave(evento) {
    evento.preventDefault();
    arrastrandoRef.current -= 1;
    if (arrastrandoRef.current <= 0) {
      arrastrandoRef.current = 0;
      setArrastrando(false);
    }
  }

  function manejarDragOver(evento) {
    evento.preventDefault();
    evento.dataTransfer.dropEffect = "copy";
  }

  function manejarDrop(evento) {
    evento.preventDefault();
    arrastrandoRef.current = 0;
    setArrastrando(false);
    const soltado = evento.dataTransfer?.files?.[0];
    if (soltado) {
      validarYAsignarArchivo(soltado);
    }
  }

  async function manejarGenerarResumenIa() {
    setCargandoResumen(true);
    try {
      const datos = proyectoId
        ? await obtenerResumenIaChatAsesor(proyectoId)
        : await obtenerResumenIaChatCliente();
      setResumenIa(datos);
      setMostrarModalResumen(true);
    } catch (err) {
      alert(err.message || "No se pudo generar el resumen con IA.");
    } finally {
      setCargandoResumen(false);
    }
  }

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState("");
  const [idEnEdicion, setIdEnEdicion] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  // Buscador estilo WhatsApp: oculto tras un icono de lupa. Al abrirlo
  // reemplaza la barra de herramientas, asi el campo nunca se confunde
  // con el de enviar mensaje.
  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const finDelHilo = useRef(null);
  const selectorDeArchivo = useRef(null);

  const respuestasRapidas = RESPUESTAS_RAPIDAS_POR_ROL[rolPropio] ?? [];

  /**
   * Marca un adjunto del hilo como avance oficial (solo asesor).
   *
   * El archivo ya está en el chat: no se vuelve a subir. El backend copia los
   * bytes a `entregables/...` con clave inmutable y registra la versión del
   * hito, así el cliente lo ve en "Avances oficiales" sin que el original
   * desaparezca del baúl.
   */
  const publicarAdjuntoComoOficial = useCallback(
    async (mensaje) => {
      if (!proyectoId) return;
      const sugerido = (mensaje.archivo_nombre || "Avance oficial").replace(
        /\.[a-z0-9]{2,5}$/i,
        "",
      );
      const titulo = window.prompt(
        "¿A qué capítulo o hito corresponde este avance?",
        sugerido,
      );
      if (titulo === null) return;
      if (titulo.trim().length < 3) {
        setError("Escribe un capítulo o hito de al menos 3 caracteres.");
        return;
      }
      try {
        setError(null);
        await promoverArchivoAOficial(proyectoId, `chat:${mensaje.id}`, titulo.trim());
        setAviso(
          `«${mensaje.archivo_nombre || "Archivo"}» quedó publicado como avance oficial.`,
        );
        window.setTimeout(() => setAviso(""), 4000);
      } catch (excepcion) {
        setError(excepcion.message);
      }
    },
    [proyectoId],
  );

  // El hilo esta acotado a 200 mensajes en el servidor, asi que buscar aqui es
  // instantaneo y evita mandar otra peticion por cada tecla.
  const mensajesVisibles = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return mensajes;
    return mensajes.filter((mensaje) =>
      (mensaje.contenido ?? "").toLowerCase().includes(termino),
    );
  }, [mensajes, busqueda]);

  // Cierra el buscador y limpia el termino: el hilo vuelve a verse completo.
  const cerrarBuscador = useCallback(() => {
    setBusqueda("");
    setBuscadorAbierto(false);
  }, []);

  const cargar = useCallback(async () => {
    try {
      const datos = await alListar();
      setMensajes(datos);
      setError(null);
    } catch (errorDeCarga) {
      setError(errorDeCarga.message);
    } finally {
      setCargando(false);
    }
  }, [alListar]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Solo se sondea mientras no hay canal en vivo: con Realtime conectado el
  // hilo se actualiza al instante y repetir la carga seria gasto inutil. Se
  // usa 5 s (y no 20) porque un canal caido dejaba al otro lado de la
  // conversacion con varios segundos de retraso.
  useEffect(() => {
    if (estadoTiempoReal === ESTADO_TIEMPO_REAL.CONECTADO) return undefined;
    const intervalo = window.setInterval(() => {
      if (document.visibilityState === "visible") cargar();
    }, 5000);
    return () => window.clearInterval(intervalo);
  }, [estadoTiempoReal, cargar]);

  // Al volver a la pestana (o enfocar la ventana) se relee el hilo una vez:
  // un mensaje recibido mientras la pestana estaba en segundo plano con el
  // canal caido se ve al instante, no al siguiente sondeo.
  useEffect(() => {
    const refrescarAlVolver = () => {
      if (document.visibilityState === "visible") cargar();
    };
    window.addEventListener("focus", refrescarAlVolver);
    document.addEventListener("visibilitychange", refrescarAlVolver);
    return () => {
      window.removeEventListener("focus", refrescarAlVolver);
      document.removeEventListener("visibilitychange", refrescarAlVolver);
    };
  }, [cargar]);

  // Al conectar (o reconectar) se relee el hilo una vez: un evento emitido
  // mientras el canal se abria se pierde, porque Broadcast no guarda historial.
  useEffect(() => {
    if (estadoTiempoReal === ESTADO_TIEMPO_REAL.CONECTADO) cargar();
  }, [estadoTiempoReal, cargar]);

  // Baja al ultimo mensaje: si no, al recargar el hilo se queda arriba y el
  // cliente no ve lo ultimo que le dijeron.
  useEffect(() => {
    finDelHilo.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensajes.length]);

  async function guardarEdicion(mensajeId, contenido) {
    setError(null);
    try {
      const actualizado = await alEditar(mensajeId, contenido);
      // Se reemplaza en el hilo en vez de recargar: conserva la posicion del scroll.
      setMensajes((previos) =>
        previos.map((m) => (m.id === mensajeId ? actualizado : m)),
      );
      setIdEnEdicion(null);
    } catch (errorDeEdicion) {
      setError(errorDeEdicion.message);
    }
  }

  async function borrarMensaje(mensaje) {
    // Confirmacion: borrar es lo unico del chat que no tiene vuelta atras
    // (ni en la interfaz, porque el registro se queda, pero el usuario tampoco
    // lo ve ya). Se pide una vez y solo para los mensajes propios.
    const acepta = window.confirm(
      "¿Borrar este mensaje del hilo? Ya no lo vera tu asesor ni tu.",
    );
    if (!acepta) return;
    setError(null);
    try {
      await alEliminar(mensaje.id);
      setMensajes((previos) => previos.filter((m) => m.id !== mensaje.id));
    } catch (errorDeBorrado) {
      setError(errorDeBorrado.message);
    }
  }

  async function manejarEnvio(evento) {
    evento?.preventDefault();
    const cuerpo = texto.trim();
    // Sin texto y sin archivo no hay nada que enviar.
    if ((!cuerpo && !archivo) || enviando) return;

    setEnviando(true);
    setProgresoSubida(0);
    setError(null);
    try {
      const nuevo = archivo
        ? await alEnviarArchivo(archivo, cuerpo, (pct) => setProgresoSubida(pct))
        : await alEnviar(cuerpo);
      // El trigger de la base difunde el mensaje en el mismo commit, asi que
      // el eco por Realtime puede llegar antes que esta respuesta: se deduplica.
      setMensajes((previos) =>
        previos.some((m) => m.id === nuevo.id) ? previos : [...previos, nuevo],
      );
      setTexto("");
      quitarArchivo();
    } catch (errorDeEnvio) {
      setError(errorDeEnvio.message);
    } finally {
      setEnviando(false);
      setProgresoSubida(0);
    }
  }

  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col"
      onDragEnter={manejarDragEnter}
      onDragOver={manejarDragOver}
      onDragLeave={manejarDragLeave}
      onDrop={manejarDrop}
    >
      {/* Overlay al arrastrar archivo (Drag & Drop) */}
      {arrastrando && (
        <div className="pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D4AF37] bg-[#071739]/85 p-6 text-white backdrop-blur-xs transition-all animate-in fade-in duration-150">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D4AF37]/50 bg-[#D4AF37]/20 text-[#F3E5AB] shadow-lg mb-3">
            <UploadCloud className="h-8 w-8 text-[#EAB308]" />
          </div>
          <p className="font-display text-base font-bold text-white">Suelta tu archivo aquí</p>
          <p className="mt-1 text-xs text-slate-300">
            Word, PDF, Excel, imágenes o ZIP (hasta 20 MB)
          </p>
        </div>
      )}

      {/* Barra de herramientas superior: buscador estilo WhatsApp (oculto tras
          la lupa) + Resumen con IA. El campo de busqueda nunca queda visible
          por defecto para no confundirse con el de enviar mensaje. */}
      <div className="border-b border-slate-200/80 bg-white px-4 py-2.5 sm:px-6 shadow-2xs">
        {buscadorAbierto || busqueda ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={cerrarBuscador}
              aria-label="Cerrar búsqueda"
              title="Cerrar búsqueda"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="relative min-w-[120px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                autoFocus
                type="search"
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
                onKeyDown={(evento) => {
                  if (evento.key === "Escape") cerrarBuscador();
                }}
                placeholder="Buscar en la conversación..."
                aria-label="Buscar en la conversación"
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-8 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-[#D4AF37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  aria-label="Limpiar busqueda"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setBuscadorAbierto(true)}
              aria-label="Buscar en la conversación"
              title="Buscar en la conversación"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 text-slate-500 transition-colors hover:border-[#D4AF37] hover:bg-white hover:text-[#0F265C] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={manejarGenerarResumenIa}
              disabled={cargandoResumen || mensajes.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/60 bg-gradient-to-r from-[#071739] via-[#0F265C] to-[#1E3A8A] px-3.5 py-2 text-xs font-bold text-[#F3E5AB] shadow-xs hover:border-[#D4AF37] hover:shadow-md transition-all disabled:opacity-40"
              title="Generar resumen inteligente de acuerdos y avances de esta conversación"
            >
              {cargandoResumen ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#EAB308]" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-[#EAB308]" />
              )}
              <span>Resumen con IA</span>
            </button>
          </div>
        )}

        {busqueda.trim() && (
          <p className="mt-1.5 text-[11.5px] text-slate-500 font-medium">
            {mensajesVisibles.length === 0
              ? "Ningún mensaje contiene ese texto."
              : `${mensajesVisibles.length} de ${mensajes.length} mensajes coinciden.`}
          </p>
        )}
      </div>

      <div
        className={
          compacto
            ? "custom-scrollbar max-h-[440px] min-h-[180px] space-y-3.5 overflow-y-auto bg-[#F8FAFC] px-4 py-4"
            : "custom-scrollbar min-h-0 flex-1 space-y-3.5 overflow-y-auto bg-[#F8FAFC] px-4 py-5 sm:px-6"
        }
      >
        {cargando ? (
          <p className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#0F265C]" /> Cargando mensajes...
          </p>
        ) : mensajes.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Todavia no hay mensajes.
            <br />
            <span className="text-[12.5px] text-slate-400">
              {proyectoId
                ? "Responde a tu cliente desde aqui."
                : "Escribe tu primera consulta y tu asesor la vera aqui."}
            </span>
          </p>
        ) : mensajesVisibles.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Ningun mensaje contiene ese texto.
          </p>
        ) : (
          mensajesVisibles.map((mensaje) => (
            <Burbuja
              key={mensaje.id}
              mensaje={mensaje}
              propio={Boolean(idPropio) && mensaje.autor_id === idPropio}
              rolPropio={rolPropio}
              alDescargar={alDescargar}
              alPublicarOficial={proyectoId ? publicarAdjuntoComoOficial : null}
              editando={idEnEdicion === mensaje.id}
              alEmpezarEdicion={() => setIdEnEdicion(mensaje.id)}
              alCancelarEdicion={() => setIdEnEdicion(null)}
              alGuardarEdicion={(contenido) => guardarEdicion(mensaje.id, contenido)}
              alBorrar={() => borrarMensaje(mensaje)}
            />
          ))
        )}
        <div ref={finDelHilo} />
      </div>

      {aviso && (
        <div className="mx-4 mb-2 mt-2 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-[12.5px] text-emerald-800 shadow-2xs sm:mx-6 animate-in fade-in duration-150">
          <div className="flex min-w-0 items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="truncate">{aviso}</span>
          </div>
          <button
            type="button"
            onClick={() => setAviso("")}
            className="rounded p-1 text-emerald-600 transition hover:bg-emerald-100"
            title="Cerrar aviso"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {error && (
        <div className="mx-4 mb-2 mt-2 flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-[12.5px] text-rose-700 shadow-2xs sm:mx-6 animate-in fade-in duration-150">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span className="truncate">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="rounded p-1 text-rose-500 hover:bg-rose-100 hover:text-rose-700 transition"
            title="Cerrar aviso"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {sinAsesor && (
        <div className="flex items-center gap-2 border-t border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>Chat deshabilitado temporalmente: esperando que Coordinación Académica asigne un asesor a tu proyecto.</span>
        </div>
      )}
      <form onSubmit={manejarEnvio} className="border-t border-slate-200/80 bg-white p-3 sm:p-4">
        {/* Archivo elegido: tarjeta enriquecida con icono, miniatura y barra de progreso */}
        {archivo && (() => {
          const detalle = obtenerDetalleArchivo(archivo.name, archivo.type);
          return (
            <div className="mb-2.5 rounded-xl border border-slate-200/90 bg-slate-50/90 p-3 shadow-xs">
              <div className="flex items-center gap-3">
                {vistaPreviaImagen ? (
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs">
                    <img
                      src={vistaPreviaImagen}
                      alt="Vista previa"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-black uppercase shadow-2xs ${detalle.colorBadge}`}>
                    {detalle.etiqueta}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-slate-800">
                    {archivo.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 font-medium">
                    {formatearTamano(archivo.size)} &middot; Listo para enviar
                  </p>
                </div>
                {!enviando && (
                  <button
                    type="button"
                    onClick={quitarArchivo}
                    aria-label="Quitar archivo"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-rose-600 transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Barra de progreso de subida si está enviando */}
              {enviando && (
                <div className="mt-2.5 pt-2 border-t border-slate-200/60 space-y-1.5">
                  <div className="flex items-center justify-between text-[11.5px] font-semibold text-[#0F265C]">
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="h-3 w-3 animate-spin text-[#D4AF37]" />
                      Subiendo archivo...
                    </span>
                    <span>{progresoSubida}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 p-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0F265C] via-[#1E3A8A] to-[#D4AF37] transition-all duration-200"
                      style={{ width: `${Math.max(5, progresoSubida)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {grabandoAudio ? (
          <div className="flex h-12 items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-2 animate-in fade-in duration-150">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-600" />
              </span>
              <Mic className="h-4 w-4 text-rose-600 animate-pulse" />
              <span className="text-xs font-semibold text-rose-900">
                Grabando nota de voz...
              </span>
              <span className="font-mono text-xs font-bold text-rose-700">
                {Math.floor(segundosGrabacion / 60)}:
                {segundosGrabacion % 60 < 10 ? "0" : ""}
                {segundosGrabacion % 60}
              </span>
              <span className="text-[10.5px] text-rose-500 hidden sm:inline">(máx 3:00)</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelarGrabacionAudio}
                aria-label="Cancelar grabación"
                title="Descartar nota de voz"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-100 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Cancelar</span>
              </button>

              <button
                type="button"
                onClick={detenerYGuardarAudio}
                aria-label="Terminar grabación"
                title="Listo para enviar"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 transition"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Listo</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-end gap-2">
            <input
              ref={selectorDeArchivo}
              type="file"
              onChange={elegirArchivo}
              className="hidden"
              accept=".pdf,.doc,.docx,.odt,.rtf,.txt,.xls,.xlsx,.ods,.csv,.ppt,.pptx,.odp,.png,.jpg,.jpeg,.webp,.gif,.zip,.rar,.7z,.mp3,.wav,.ogg,.webm,.m4a"
            />
            <button
              type="button"
              onClick={() => selectorDeArchivo.current?.click()}
              disabled={enviando || sinAsesor}
              aria-label="Adjuntar archivo"
              title="Adjuntar archivo (o arrastra y suelta aquí)"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 disabled:opacity-40"
            >
              <Paperclip className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={iniciarGrabacionAudio}
              disabled={enviando || sinAsesor || Boolean(archivo)}
              aria-label="Grabar nota de voz"
              title={
                Boolean(archivo)
                  ? "Ya tienes un archivo adjunto"
                  : "Grabar nota de voz con tu micrófono"
              }
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 disabled:opacity-40"
            >
              <Mic className="h-[18px] w-[18px]" />
            </button>

            {respuestasRapidas.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMostrarPlantillas((prev) => !prev)}
                  disabled={enviando || sinAsesor}
                  aria-label="Plantillas de respuesta rápida"
                  title={mostrarPlantillas ? "Cerrar plantillas" : "Ver plantillas de respuesta rápida"}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition disabled:opacity-40 ${
                    mostrarPlantillas
                      ? "border-[#D4AF37] bg-amber-50 text-[#0F265C] shadow-2xs ring-2 ring-[#D4AF37]/30"
                      : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  <Sparkles className={`h-[18px] w-[18px] ${mostrarPlantillas ? "text-[#D4AF37]" : ""}`} />
                </button>

                {/* Popover flotante: SOLO aparece al tocar la estrellita */}
                {mostrarPlantillas && (
                  <div className="absolute bottom-full left-0 mb-2 z-40 w-72 sm:w-80 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-[#0F265C]">
                        <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                        Plantillas Rápidas
                      </span>
                      <button
                        type="button"
                        onClick={() => setMostrarPlantillas(false)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
                        title="Cerrar plantillas"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1 max-h-56 overflow-y-auto custom-scrollbar">
                      {respuestasRapidas.map((atajo, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setTexto(atajo);
                            setMostrarPlantillas(false);
                          }}
                          className="w-full text-left rounded-xl px-3 py-2 text-xs text-slate-700 hover:bg-amber-50/80 hover:text-[#0F265C] transition font-medium border border-transparent hover:border-amber-200/60"
                        >
                          {atajo}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <textarea
              value={texto}
              onChange={(evento) => setTexto(evento.target.value.slice(0, MAXIMO_LARGO))}
              onPaste={manejarPegado}
              onKeyDown={(evento) => {
                // Enter envia; Shift+Enter hace salto de linea.
                if (evento.key === "Enter" && !evento.shiftKey) {
                  evento.preventDefault();
                  manejarEnvio(evento);
                }
              }}
              rows={1}
              disabled={sinAsesor || enviando}
              placeholder={
                sinAsesor
                  ? "Chat pausado: esperando asignación de asesor..."
                  : proyectoId
                    ? "Escribe un mensaje o pega un archivo..."
                    : "Escribe tu consulta o pega un archivo..."
              }
              className="min-h-[44px] max-h-32 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-[#D4AF37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 transition"
            />
            <button
              type="submit"
              disabled={(!texto.trim() && !archivo) || enviando || sinAsesor}
              aria-label="Enviar mensaje"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#071739] via-[#0F265C] to-[#1E3A8A] text-[#F3E5AB] shadow-xs hover:shadow-md hover:brightness-110 transition disabled:cursor-not-allowed disabled:opacity-40"
            >
              {enviando ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#EAB308]" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </div>
        )}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5 text-slate-500 font-medium">
            <Lock className="h-3 w-3 text-slate-400" />
            {proyectoId ? "Visible solo para ti y tu cliente" : "Visible solo para ti y tu asesor"}
          </span>
          <span className="hidden sm:inline text-slate-400">
            Enter envía &middot; Shift+Enter salta de línea
          </span>
          <span className="text-slate-400">Archivos hasta 20 MB</span>
        </div>
      </form>

      {/* --- MODAL RESUMEN CON IA --- */}
      {mostrarModalResumen && resumenIa && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071b33]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setMostrarModalResumen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-[#D4AF37]/30"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera del modal */}
            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-[#071739] via-[#0F265C] to-[#1E3A8A] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#EAB308]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-white leading-tight">
                    Resumen Inteligente del Chat
                  </h3>
                  <p className="text-[11px] text-[#F3E5AB]">
                    {resumenIa.total_mensajes} mensaje(s) analizados &middot; {resumenIa.proveedor === "gemini" ? "Google Gemini" : "Analizador IA"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMostrarModalResumen(false)}
                className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Contenido del resumen */}
            <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto p-6 text-xs text-slate-700">
              {/* Resumen ejecutivo */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                <span className="inline-block text-[10.5px] font-extrabold uppercase tracking-wider text-[#0F265C] mb-1">
                  Resumen Ejecutivo
                </span>
                <p className="text-[12.5px] leading-relaxed text-slate-800 font-medium">
                  {resumenIa.resumen_ejecutivo}
                </p>
              </div>

              {/* Acuerdos y temas tratados */}
              {resumenIa.acuerdos_y_temas?.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-1.5 font-bold text-[#0F265C] mb-2 uppercase text-[11px] tracking-wider">
                    <ListChecks className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Puntos Clave y Acuerdos
                  </h4>
                  <ul className="space-y-1.5">
                    {resumenIa.acuerdos_y_temas.map((tema, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100"
                      >
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#0F265C]/10 text-[10px] font-bold text-[#0F265C] mt-0.5">
                          {i + 1}
                        </span>
                        <span className="text-[12px] leading-snug text-slate-700">{tema}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Próximos pasos */}
              {resumenIa.proximos_pasos?.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-1.5 font-bold text-emerald-800 mb-2 uppercase text-[11px] tracking-wider">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Próximos Pasos y Tareas
                  </h4>
                  <ul className="space-y-1.5">
                    {resumenIa.proximos_pasos.map((paso, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 rounded-lg bg-emerald-50/60 p-2.5 border border-emerald-200/60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 mt-0.5" />
                        <span className="text-[12px] leading-snug text-emerald-950 font-medium">{paso}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Participantes */}
              {resumenIa.participantes?.length > 0 && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Participantes: {resumenIa.participantes.join(", ")}</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-3">
              <button
                type="button"
                onClick={manejarGenerarResumenIa}
                disabled={cargandoResumen}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0F265C] hover:text-[#D4AF37] transition-colors"
              >
                <Sparkles className="h-3 w-3" />
                Actualizar análisis
              </button>
              <button
                type="button"
                onClick={() => setMostrarModalResumen(false)}
                className="rounded-lg bg-slate-200 px-4 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-300 transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
