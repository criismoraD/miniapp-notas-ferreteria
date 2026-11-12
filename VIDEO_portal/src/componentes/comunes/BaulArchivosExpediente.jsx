import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FolderArchive,
  Download,
  Loader2,
  Search,
  RefreshCw,
  BadgeCheck,
  Paperclip,
  Sparkles,
  AlertCircle,
} from "lucide-react";

import {
  descargarArchivoDelBaul,
  listarArchivosDelBaul,
} from "@/servicios/servicioExpedientePortal";
import {
  clasificarArchivo,
  etiquetaDeOrigen,
  formatearFecha,
  formatearTamano,
  textoBuscable,
} from "@/lib/archivosBaul";

/**
 * Baúl de archivos del expediente (vista del CLIENTE).
 *
 * Una sola fuente de verdad: `GET /api/portal/archivos`. El asesor consulta
 * el mismo servicio con el mismo filtro, así que ya no puede pasar que él vea
 * archivos que el cliente no ve.
 *
 * Dos categorías separadas a propósito:
 * - BAUL: todo lo que se intercambió por chat o se adjuntó al editor, de
 *   cualquier tipo (documento, imagen, audio, video, comprimido).
 * - AVANCE_OFICIAL: versiones publicadas y entregables. No se mezclan con el
 *   material de trabajo.
 *
 * La descarga SIEMPRE pasa por el endpoint autenticado (blob). Antes se abría
 * `archivo_url`, una URL firmada que caducaba a los 7 días y dejaba enlaces
 * muertos sin que nadie hubiera tocado nada.
 */

const CATEGORIAS = [
  { id: "todos", etiqueta: "Todo" },
  { id: "BAUL", etiqueta: "Baúl de trabajo" },
  { id: "AVANCE_OFICIAL", etiqueta: "Avances oficiales" },
];

const FILTROS_TIPO = [
  { id: "todos", etiqueta: "Todos" },
  { id: "documento", etiqueta: "Documentos" },
  { id: "imagen", etiqueta: "Imágenes" },
  { id: "audio", etiqueta: "Audios" },
  { id: "video", etiqueta: "Videos" },
  { id: "otro", etiqueta: "Otros" },
];

export function BaulArchivosExpediente() {
  const [archivos, setArchivos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [descargandoId, setDescargandoId] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("todos");
  const [tipo, setTipo] = useState("todos");

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      const lista = await listarArchivosDelBaul();
      setArchivos(lista);
    } catch (excepcion) {
      setError(excepcion.message || "No se pudo cargar el baúl.");
      setArchivos([]);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const conteos = useMemo(() => {
    return archivos.reduce(
      (acumulado, archivo) => {
        acumulado.todos += 1;
        if (archivo.categoria === "BAUL") acumulado.baul += 1;
        if (archivo.categoria === "AVANCE_OFICIAL") acumulado.oficial += 1;
        return acumulado;
      },
      { todos: 0, baul: 0, oficial: 0 },
    );
  }, [archivos]);

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return archivos.filter((archivo) => {
      if (categoria !== "todos" && archivo.categoria !== categoria) return false;

      const info = clasificarArchivo(archivo);
      if (tipo !== "todos" && info.familia !== tipo) return false;

      if (!texto) return true;
      return textoBuscable(archivo).includes(texto);
    });
  }, [archivos, busqueda, categoria, tipo]);

  const descargar = async (archivo) => {
    setDescargandoId(archivo.id);
    try {
      const url = await descargarArchivoDelBaul(archivo.id);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = archivo.nombre || "archivo";
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (excepcion) {
      setError(excepcion.message || "No se pudo descargar el archivo.");
    } finally {
      setDescargandoId(null);
    }
  };

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
        <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#0F265C]" />
        <span className="text-xs font-semibold">
          Organizando los archivos de tu expediente...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#0F265C]">
              <FolderArchive className="h-5 w-5 text-[#D4AF37]" />
              Baúl de Archivos del Proyecto
            </h3>
            <p className="mt-0.5 max-w-xl text-xs text-slate-500">
              Único lugar donde están tus archivos: material de trabajo del chat,
              versiones del editor y entregables oficiales. Filtra por
              «Baúl de trabajo» o «Avances oficiales» sin cambiar de lista.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-[#0F265C]">
              {conteos.todos} archivo(s)
            </span>
            <button
              type="button"
              onClick={cargar}
              title="Actualizar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
          {CATEGORIAS.map((opcion) => {
            const activa = categoria === opcion.id;
            const total =
              opcion.id === "todos"
                ? conteos.todos
                : opcion.id === "BAUL"
                  ? conteos.baul
                  : conteos.oficial;
            return (
              <button
                key={opcion.id}
                type="button"
                onClick={() => setCategoria(opcion.id)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${
                  activa
                    ? "bg-[#0F265C] text-white shadow-xs"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {opcion.id === "AVANCE_OFICIAL" && (
                  <BadgeCheck className="h-3.5 w-3.5" />
                )}
                {opcion.id === "BAUL" && <Paperclip className="h-3.5 w-3.5" />}
                {opcion.etiqueta}
                <span
                  className={`rounded-full px-1.5 text-[10px] ${
                    activa ? "bg-white/20" : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {total}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar por nombre, etiqueta o descripción..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#D4AF37] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTROS_TIPO.map((opcion) => (
              <button
                key={opcion.id}
                type="button"
                onClick={() => setTipo(opcion.id)}
                className={`h-8 rounded-lg px-2.5 text-[11px] font-semibold transition ${
                  tipo === opcion.id
                    ? "bg-[#D4AF37] text-white"
                    : "border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                }`}
              >
                {opcion.etiqueta}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {filtrados.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-400">
          <FolderArchive className="mx-auto mb-2 h-10 w-10 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">
            No hay archivos en esta vista
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {busqueda || categoria !== "todos" || tipo !== "todos"
              ? "Prueba con otro filtro o borra la búsqueda."
              : "Cuando tu asesor envíe material o publique un avance, aparecerá aquí."}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((archivo) => {
            const info = clasificarArchivo(archivo);
            const descargando = descargandoId === archivo.id;
            const esOficial = archivo.categoria === "AVANCE_OFICIAL";

            return (
              <div
                key={archivo.id}
                className={`flex flex-col justify-between rounded-xl border bg-white p-4 shadow-2xs transition hover:shadow-sm ${
                  esOficial
                    ? "border-[#D4AF37]/45 hover:border-[#D4AF37]"
                    : "border-slate-200/90 hover:border-[#D4AF37]/50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-mono text-[10px] font-black uppercase shadow-2xs ${info.badge}`}
                  >
                    {info.tipo}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-xs font-bold text-slate-900"
                      title={archivo.nombre}
                    >
                      {archivo.nombre}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[#0F265C]">
                      {esOficial && (
                        <BadgeCheck className="h-3 w-3 text-[#D4AF37]" />
                      )}
                      {etiquetaDeOrigen(archivo, true)}
                    </p>

                    {/* Capítulo o hito del avance oficial: antes vivía en una
                        lista aparte de "versiones entregadas". */}
                    {esOficial && archivo.titulo && (
                      <p
                        className="mt-1 truncate text-[11px] font-semibold text-slate-700"
                        title={archivo.titulo}
                      >
                        {archivo.titulo}
                      </p>
                    )}

                    {archivo.descripcion && (
                      <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500">
                        {archivo.descripcion}
                      </p>
                    )}

                    {(archivo.etiquetas || []).length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {(archivo.etiquetas || []).slice(0, 4).map((etiqueta) => (
                          <span
                            key={etiqueta}
                            className="inline-flex items-center gap-0.5 rounded-full border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                          >
                            {archivo.origen_etiquetas === "modelo" && (
                              <Sparkles className="h-2.5 w-2.5 text-[#D4AF37]" />
                            )}
                            {etiqueta}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-1.5 flex items-center gap-2 text-[10.5px] text-slate-400">
                      {archivo.tamano_bytes ? (
                        <span>{formatearTamano(archivo.tamano_bytes)}</span>
                      ) : null}
                      {archivo.tamano_bytes ? <span>&middot;</span> : null}
                      <span>{formatearFecha(archivo.fecha)}</span>
                      {esOficial && archivo.estado ? (
                        <span>&middot; {String(archivo.estado).replace(/_/g, " ")}</span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-end border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => descargar(archivo)}
                    disabled={descargando}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-[#0F265C] hover:text-white disabled:opacity-50"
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
