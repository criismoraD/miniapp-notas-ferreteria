/**
 * Utilidades compartidas del baúl de archivos.
 *
 * Las usan las dos vistas (cliente y asesor) para que un PDF se pinte igual
 * en los dos portales y para que las etiquetas de origen no se contradigan.
 */

export const CATEGORIA_BAUL = "BAUL";
export const CATEGORIA_AVANCE_OFICIAL = "AVANCE_OFICIAL";

export function formatearTamano(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatearFecha(fecha) {
  if (!fecha) return "";
  try {
    return new Date(fecha).toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

/**
 * Familia y etiqueta visual del archivo.
 *
 * Se mira el MIME primero: la extensión miente a menudo (un .docx renombrado,
 * un adjunto sin nombre) y el MIME lo fija el backend al guardar.
 */
export function clasificarArchivo(archivo) {
  const mime = (archivo?.tipo_mime || "").toLowerCase();
  const nombre = (archivo?.nombre || "").toLowerCase();

  if (mime.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|svg)$/.test(nombre)) {
    return {
      familia: "imagen",
      tipo: "IMG",
      badge: "bg-purple-100 text-purple-800 border-purple-200",
    };
  }
  if (mime.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|webm)$/.test(nombre)) {
    return {
      familia: "audio",
      tipo: "AUDIO",
      badge: "bg-indigo-100 text-indigo-800 border-indigo-200",
    };
  }
  if (mime.startsWith("video/") || /\.(mp4|mov|avi|mkv)$/.test(nombre)) {
    return {
      familia: "video",
      tipo: "VIDEO",
      badge: "bg-cyan-100 text-cyan-800 border-cyan-200",
    };
  }
  if (mime === "application/pdf" || /\.pdf$/.test(nombre)) {
    return {
      familia: "documento",
      tipo: "PDF",
      badge: "bg-rose-100 text-rose-800 border-rose-200",
    };
  }
  if (/word|officedocument\.wordprocessing/.test(mime) || /\.(docx?|odt|rtf)$/.test(nombre)) {
    return {
      familia: "documento",
      tipo: "DOC",
      badge: "bg-blue-100 text-blue-800 border-blue-200",
    };
  }
  if (/spreadsheet|excel/.test(mime) || /\.(xlsx?|ods|csv)$/.test(nombre)) {
    return {
      familia: "documento",
      tipo: "XLS",
      badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    };
  }
  if (/\.(zip|rar|7z)$/.test(nombre)) {
    return {
      familia: "otro",
      tipo: "ZIP",
      badge: "bg-slate-100 text-slate-800 border-slate-200",
    };
  }
  return {
    familia: "otro",
    tipo: "ARCH",
    badge: "bg-slate-100 text-slate-800 border-slate-200",
  };
}

/** Texto de procedencia que se muestra bajo el nombre del archivo. */
export function etiquetaDeOrigen(archivo, esCliente = false) {
  if (archivo?.categoria === CATEGORIA_AVANCE_OFICIAL) {
    if (archivo.origen === "EDITOR") return "Editor de tesis";
    return "Entregable oficial";
  }
  if (archivo?.origen === "CHAT") {
    if (esCliente) {
      return archivo.autor_rol === "CLIENTE"
        ? "Enviado por ti"
        : "Enviado por tu asesor";
    }
    return archivo.autor_rol === "CLIENTE"
      ? "Enviado por el cliente"
      : "Enviado por ti";
  }
  return "Baúl";
}

/** Texto plano para el buscador: nombre + título + descripción + etiquetas. */
export function textoBuscable(archivo) {
  return [archivo?.nombre, archivo?.titulo, archivo?.descripcion, ...(archivo?.etiquetas || [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}
