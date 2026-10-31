import { useEffect, useMemo, useState } from "react";
import {
  FolderArchive,
  Download,
  Loader2,
  FileText,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  User,
  Paperclip,
} from "lucide-react";
import { listarMensajes, descargarArchivo } from "@/servicios/servicioExpedientePortal";

function formatearTamano(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function clasificarArchivo(nombre = "") {
  const n = (nombre || "").toLowerCase();
  if (/\.(docx?|odt|rtf|txt)$/.test(n)) {
    return { tipo: "DOC", badge: "bg-blue-100 text-blue-800 border-blue-200", categoria: "documento" };
  }
  if (/\.pdf$/.test(n)) {
    return { tipo: "PDF", badge: "bg-rose-100 text-rose-800 border-rose-200", categoria: "pdf" };
  }
  if (/\.(xlsx?|ods|csv)$/.test(n)) {
    return { tipo: "XLS", badge: "bg-emerald-100 text-emerald-800 border-emerald-200", categoria: "documento" };
  }
  if (/\.(png|jpe?g|webp|gif)$/.test(n)) {
    return { tipo: "IMG", badge: "bg-purple-100 text-purple-800 border-purple-200", categoria: "imagen" };
  }
  if (/\.(mp3|wav|ogg|webm|m4a)$/.test(n)) {
    return { tipo: "AUDIO", badge: "bg-indigo-100 text-indigo-800 border-indigo-200", categoria: "audio" };
  }
  if (/\.(zip|rar|7z)$/.test(n)) {
    return { tipo: "ZIP", badge: "bg-slate-100 text-slate-800 border-slate-200", categoria: "comprimido" };
  }
  return { tipo: "ARCH", badge: "bg-slate-100 text-slate-800 border-slate-200", categoria: "otro" };
}

export function BaulArchivosExpediente({ versiones = [] }) {
  const [archivosChat, setArchivosChat] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [descargandoId, setDescargandoId] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("todos");

  useEffect(() => {
    let vigente = true;
    listarMensajes()
      .then((mensajes) => {
        if (!vigente) return;
        const conAdjunto = (Array.isArray(mensajes) ? mensajes : [])
          .filter((m) => Boolean(m.archivo_nombre))
          .map((m) => ({
            id: `chat-${m.id}`,
            mensajeId: m.id,
            nombre: m.archivo_nombre,
            tamano: m.archivo_tamano,
            fecha: m.created_at,
            autorRol: m.autor_rol,
            origen: "Chat con Asesor",
            esChat: true,
          }));
        setArchivosChat(conAdjunto);
      })
      .catch(() => {
        if (vigente) setArchivosChat([]);
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, []);

  // Consolidar entregables de versiones + adjuntos del chat
  const listaConsolidada = useMemo(() => {
    const entregables = (versiones || [])
      .filter((v) => Boolean(v.archivo_url))
      .map((v) => ({
        id: `version-${v.id}`,
        nombre: v.capitulo_o_hito ? `${v.capitulo_o_hito}.docx` : `Entregable_v${v.numero_version}.docx`,
        tamano: null,
        fecha: v.fecha_entrega_real || v.created_at,
        autorRol: "COORDINACION",
        origen: `Entregable Oficial (v${v.numero_version})`,
        urlDirecta: v.archivo_url,
        esChat: false,
      }));

    return [...entregables, ...archivosChat].sort((a, b) => {
      const fechaA = new Date(a.fecha || 0).getTime();
      const fechaB = new Date(b.fecha || 0).getTime();
      return fechaB - fechaA;
    });
  }, [versiones, archivosChat]);

  // Filtrado por texto y categoría
  const archivosFiltrados = useMemo(() => {
    return listaConsolidada.filter((item) => {
      const info = clasificarArchivo(item.nombre);
      const coincideTexto = (item.nombre || "").toLowerCase().includes(busqueda.trim().toLowerCase());
      const coincideCat =
        filtroCategoria === "todos" ||
        (filtroCategoria === "documentos" && (info.categoria === "documento" || info.categoria === "pdf")) ||
        (filtroCategoria === "pdf" && info.categoria === "pdf") ||
        (filtroCategoria === "imagenes" && info.categoria === "imagen") ||
        (filtroCategoria === "audio" && info.categoria === "audio");

      return coincideTexto && coincideCat;
    });
  }, [listaConsolidada, busqueda, filtroCategoria]);

  const descargarItem = async (item) => {
    if (!item.esChat && item.urlDirecta) {
      window.open(item.urlDirecta, "_blank", "noopener,noreferrer");
      return;
    }
    setDescargandoId(item.id);
    try {
      const url = await descargarArchivo(item.mensajeId);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = item.nombre || "archivo";
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      alert(err.message || "No se pudo descargar el archivo.");
    } finally {
      setDescargandoId(null);
    }
  };

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500 rounded-2xl border border-slate-200 bg-white">
        <Loader2 className="h-6 w-6 animate-spin text-[#0F265C] mb-2" />
        <span className="text-xs font-semibold">Organizando los archivos de tu expediente...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Barra de cabecera con buscador y filtros */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F265C] flex items-center gap-2">
              <FolderArchive className="h-5 w-5 text-[#D4AF37]" />
              Baúl de Archivos del Proyecto
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Todos los documentos, entregables, guías y audios intercambiados en tu proceso de tesis.
            </p>
          </div>
          <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-[#0F265C]">
            {listaConsolidada.length} archivo(s) registrados
          </span>
        </div>

        {/* Buscador y botones de filtro */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre de archivo..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#D4AF37] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "todos", etiqueta: "Todos" },
              { id: "documentos", etiqueta: "Documentos / Word" },
              { id: "pdf", etiqueta: "PDFs" },
              { id: "imagenes", etiqueta: "Imágenes" },
              { id: "audio", etiqueta: "Audios" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFiltroCategoria(f.id)}
                className={`h-8 px-3 rounded-lg text-xs font-semibold transition ${
                  filtroCategoria === f.id
                    ? "bg-[#0F265C] text-white shadow-xs"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {f.etiqueta}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lista de archivos */}
      {archivosFiltrados.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-400">
          <FolderArchive className="mx-auto h-10 w-10 text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-700">No se encontraron archivos</p>
          <p className="mt-1 text-xs text-slate-500">
            {busqueda
              ? "Ningún archivo coincide con tu búsqueda."
              : "Los documentos compartidos en el chat o como entregables aparecerán aquí automáticamente."}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {archivosFiltrados.map((item) => {
            const info = clasificarArchivo(item.nombre);
            const descargando = descargandoId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs hover:border-[#D4AF37]/50 hover:shadow-sm transition"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-black uppercase shadow-2xs ${info.badge}`}
                  >
                    {info.tipo}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900" title={item.nombre}>
                      {item.nombre}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#0F265C]">
                      {item.origen}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[10.5px] text-slate-400">
                      {item.tamano && <span>{formatearTamano(item.tamano)}</span>}
                      {item.tamano && <span>&middot;</span>}
                      <span>
                        {item.fecha
                          ? new Date(item.fecha).toLocaleDateString("es-PE", {
                              day: "2-digit",
                              month: "short",
                            })
                          : ""}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => descargarItem(item)}
                    disabled={descargando}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-[#0F265C] hover:text-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition disabled:opacity-50"
                  >
                    {descargando ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    <span>Descargar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
