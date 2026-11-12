import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Download,
  FolderArchive,
  Loader2,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

import {
  descargarArchivoDelProyecto,
  etiquetarArchivosDelProyecto,
  listarArchivosDeProyecto,
  promoverArchivoAOficial,
} from "@/servicios/servicioAsesorPortal";
import {
  CATEGORIA_AVANCE_OFICIAL,
  CATEGORIA_BAUL,
  clasificarArchivo,
  etiquetaDeOrigen,
  formatearFecha,
  formatearTamano,
  textoBuscable,
} from "@/lib/archivosBaul";

/**
 * Baúl de archivos del proyecto (vista del ASESOR).
 *
 * Es la contraparte exacta del baúl del cliente: mismo endpoint de servicio,
 * mismo filtro `solo_visibles=True`, misma clasificación. Si algo aparece
 * aquí, el cliente lo ve; si algo es un avance oficial, sale marcado.
 *
 * Es la ÚNICA lista de archivos de la ficha del proyecto: las antiguas
 * tarjetas de "avances publicados" y de "entregables oficiales" se retiraron
 * porque repetían estos mismos registros con otros filtros.
 *
 * Acciones del asesor, todas desde la misma tarjeta de archivo:
 * 1. Publicar cualquier archivo de trabajo como avance oficial, sin volver a
 *    subirlo: el backend copia los bytes a una clave inmutable.
 * 2. Retirar un avance oficial (lo decide `alRetirarArchivo`, que anula la
 *    versión del editor o quita el entregable del hito).
 * 3. Pedir etiquetas y descripción con IA para lo que aún no está en caché.
 */

const CATEGORIAS = [
  { id: "todos", etiqueta: "Todo" },
  { id: CATEGORIA_BAUL, etiqueta: "Baúl de trabajo" },
  { id: CATEGORIA_AVANCE_OFICIAL, etiqueta: "Avances oficiales" },
];

const FILTROS_TIPO = [
  { id: "todos", etiqueta: "Todos" },
  { id: "documento", etiqueta: "Documentos" },
  { id: "imagen", etiqueta: "Imágenes" },
  { id: "audio", etiqueta: "Audios" },
  { id: "video", etiqueta: "Videos" },
  { id: "otro", etiqueta: "Otros" },
];

function tituloSugerido(archivo) {
  const base = archivo?.titulo || archivo?.nombre || "Avance";
  return base.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_-]+/g, " ").trim();
}

export function BaulArchivosProyecto({ proyectoId, alRetirarArchivo = null }) {
  const [archivos, setArchivos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("todos");
  const [tipo, setTipo] = useState("todos");
  const [descargandoId, setDescargandoId] = useState(null);
  const [retirandoId, setRetirandoId] = useState(null);
  const [etiquetando, setEtiquetando] = useState(false);

  // Modal "publicar como avance oficial"
  const [aPublicar, setAPublicar] = useState(null);
  const [tituloHito, setTituloHito] = useState("");
  const [publicando, setPublicando] = useState(false);

  const cargar = useCallback(async () => {
    if (!proyectoId) return;
    setCargando(true);
    setError("");
    try {
      const lista = await listarArchivosDeProyecto(proyectoId);
      setArchivos(lista);
    } catch (excepcion) {
      setError(excepcion.message || "No se pudo cargar el baúl del proyecto.");
      setArchivos([]);
    } finally {
      setCargando(false);
    }
  }, [proyectoId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const mostrarAviso = (texto) => {
    setAviso(texto);
    window.clearTimeout(mostrarAviso._temporizador);
    mostrarAviso._temporizador = window.setTimeout(() => setAviso(""), 3600);
  };

  const conteos = useMemo(() => {
    return archivos.reduce(
      (acumulado, archivo) => {
        acumulado.todos += 1;
        if (archivo.categoria === CATEGORIA_BAUL) acumulado.baul += 1;
        if (archivo.categoria === CATEGORIA_AVANCE_OFICIAL) acumulado.oficial += 1;
        return acumulado;
      },
      { todos: 0, baul: 0, oficial: 0 },
    );
  }, [archivos]);

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return archivos.filter((archivo) => {
      if (categoria !== "todos" && archivo.categoria !== categoria) return false;
      if (tipo !== "todos" && clasificarArchivo(archivo).familia !== tipo) return false;
      if (!texto) return true;
      return textoBuscable(archivo).includes(texto);
    });
  }, [archivos, busqueda, categoria, tipo]);

  const descargar = async (archivo) => {
    setDescargandoId(archivo.id);
    try {
      const url = await descargarArchivoDelProyecto(proyectoId, archivo.id);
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

  /**
   * Retira un avance oficial sin salir del baúl. La regla de negocio (qué se
   * anula y con qué confirmación) la decide la página que usa el componente;
   * aquí solo se refresca la lista cuando la acción devuelve un cambio real.
   */
  const retirar = async (archivo) => {
    if (typeof alRetirarArchivo !== "function") return;
    setRetirandoId(archivo.id);
    setError("");
    try {
      const huboCambio = await alRetirarArchivo(archivo);
      if (huboCambio) {
        mostrarAviso("El avance oficial se retiró y ya no lo ve el cliente.");
        await cargar();
      }
    } catch (excepcion) {
      setError(excepcion.message || "No se pudo retirar el avance oficial.");
    } finally {
      setRetirandoId(null);
    }
  };

  const abrirPublicacion = (archivo) => {
    setAPublicar(archivo);
    setTituloHito(tituloSugerido(archivo));
    setError("");
  };

  const confirmarPublicacion = async () => {
    if (!aPublicar) return;
    const titulo = tituloHito.trim();
    if (titulo.length < 3) {
      setError("Escribe el capítulo o hito al que corresponde este avance.");
      return;
    }
    setPublicando(true);
    setError("");
    try {
      await promoverArchivoAOficial(proyectoId, aPublicar.id, titulo);
      setAPublicar(null);
      mostrarAviso("Avance oficial publicado. El cliente ya puede verlo.");
      await cargar();
    } catch (excepcion) {
      setError(excepcion.message || "No se pudo publicar el avance oficial.");
    } finally {
      setPublicando(false);
    }
  };

  const etiquetarConIa = async () => {
    setEtiquetando(true);
    setError("");
    try {
      const resultado = await etiquetarArchivosDelProyecto(proyectoId, 20);
      mostrarAviso(
        `Etiquetado: ${resultado.procesados} archivo(s) nuevos, ` +
          `${resultado.reutilizados} reutilizados de caché, ` +
          `${resultado.llamadas_ia} llamada(s) a la IA.`,
      );
      await cargar();
    } catch (excepcion) {
      setError(excepcion.message || "No se pudo completar el etiquetado.");
    } finally {
      setEtiquetando(false);
    }
  };

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
        <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#0F265C]" />
        <span className="text-xs font-semibold">Cargando el baúl del proyecto...</span>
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
              Baúl de archivos del proyecto
            </h3>
            <p className="mt-0.5 max-w-xl text-xs text-slate-500">
              Una sola lista con el material del chat, las versiones del editor
              y los entregables oficiales: exactamente lo que ve el cliente.
              Publica o retira un avance oficial sin volver a subir nada.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-[#0F265C]">
              {conteos.todos} archivo(s)
            </span>
            <button
              type="button"
              onClick={etiquetarConIa}
              disabled={etiquetando || conteos.todos === 0}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 text-xs font-semibold text-[#8a6d1f] transition hover:bg-[#D4AF37]/20 disabled:opacity-50"
            >
              {etiquetando ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Etiquetar con IA
            </button>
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
                : opcion.id === CATEGORIA_BAUL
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
                {opcion.id === CATEGORIA_AVANCE_OFICIAL && (
                  <BadgeCheck className="h-3.5 w-3.5" />
                )}
                {opcion.id === CATEGORIA_BAUL && <Paperclip className="h-3.5 w-3.5" />}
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

      {aviso && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
          {aviso}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {filtrados.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-400">
          <FolderArchive className="mx-auto mb-2 h-10 w-10 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">Sin archivos en esta vista</p>
          <p className="mt-1 text-xs text-slate-500">
            Lo que envíes por el chat o adjuntes al editor aparecerá aquí
            automáticamente, también para el cliente.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((archivo) => {
            const info = clasificarArchivo(archivo);
            const descargando = descargandoId === archivo.id;
            const retirando = retirandoId === archivo.id;
            const esOficial = archivo.categoria === CATEGORIA_AVANCE_OFICIAL;
            const permiteRetirar = typeof alRetirarArchivo === "function";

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
                      {esOficial && <BadgeCheck className="h-3 w-3 text-[#D4AF37]" />}
                      {etiquetaDeOrigen(archivo, false)}
                    </p>

                    {/* El capítulo o hito es el dato que antes solo aparecía
                        en las tarjetas de avances y entregables retiradas. */}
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

                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  {esOficial ? (
                    permiteRetirar ? (
                      <button
                        type="button"
                        onClick={() => retirar(archivo)}
                        disabled={retirando}
                        title="Retirar este avance oficial: deja de verse en el portal del cliente"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                      >
                        {retirando ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        <span>{retirando ? "Retirando" : "Retirar"}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8a6d1f]">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Avance oficial
                      </span>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => abrirPublicacion(archivo)}
                      title="Publicarlo como avance oficial para el cliente"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#8a6d1f] transition hover:bg-[#D4AF37]/20"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Avance oficial</span>
                    </button>
                  )}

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

      {aPublicar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="font-display text-base font-bold text-[#0F265C]">
                  Publicar como avance oficial
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Se creará una versión nueva del hito. El archivo original
                  seguirá en el baúl de trabajo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAPublicar(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 truncate rounded-lg bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-600">
              {aPublicar.nombre}
            </p>

            <label className="mt-3 block text-xs font-semibold text-slate-700">
              Capítulo o hito
              <input
                type="text"
                value={tituloHito}
                onChange={(evento) => setTituloHito(evento.target.value)}
                maxLength={120}
                autoFocus
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-800 focus:border-[#D4AF37] focus:outline-none"
                placeholder="Ej. Capítulo II: Marco teórico"
              />
            </label>

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setAPublicar(null)}
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarPublicacion}
                disabled={publicando}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F265C] px-4 text-xs font-semibold text-white transition hover:bg-[#0b1c45] disabled:opacity-60"
              >
                {publicando ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                Publicar avance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
