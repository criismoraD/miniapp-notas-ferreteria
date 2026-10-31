import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Loader2,
  Lock,
  Maximize2,
  MessageCircle,
  MessageSquare,
  Minimize2,
  RotateCcw,
  Send,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import { HojaTesisCliente } from "./HojaTesisCliente";
import {
  comentarAvance,
  descargarMiAvance,
  listarMisAvances,
  obtenerMiAvance,
} from "@/servicios/servicioTesisPortal";

/**
 * Visor de avances de tesis del Portal del Cliente.
 *
 * - Solo lectura: no hay contenteditable ni editor.
 * - Si el cliente tiene cuotas vencidas, el backend devuelve
 *   `puede_copiar_texto = false` y `puede_descargar_archivos = false`.
 *   Aquí se aplica: sin selección, sin clic derecho, sin Ctrl+C/A/P,
 *   sin impresión y con marca de agua.
 */

function formatearFecha(valor) {
  if (!valor) return "";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "";
  return fecha.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

const ETIQUETA_TIPO = {
  AVANCE_VISIBLE: "Avance publicado",
  ENTREGABLE_FINAL: "Entrega final",
};

export function VisorTesisCliente({ proyectoId }) {
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [permisos, setPermisos] = useState(null);
  const [versiones, setVersiones] = useState([]);
  const [versionId, setVersionId] = useState("");
  const [detalle, setDetalle] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [textoComentario, setTextoComentario] = useState("");
  const [enviandoComentario, setEnviandoComentario] = useState(false);
  const [descargando, setDescargando] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [pantallaCompleta, setPantallaCompleta] = useState(false);
  const [temaLectura, setTemaLectura] = useState("blanco");

  const zonaProtegidaRef = useRef(null);

  const mostrarAviso = useCallback((texto) => {
    setAviso(texto);
    window.clearTimeout(mostrarAviso._temporizador);
    mostrarAviso._temporizador = window.setTimeout(() => setAviso(""), 3600);
  }, []);

  const cambiarZoom = (delta) => {
    setZoom((prev) => Math.min(140, Math.max(60, prev + delta)));
  };

  const alternarPantallaCompleta = () => {
    if (!document.fullscreenElement) {
      if (zonaProtegidaRef.current?.requestFullscreen) {
        zonaProtegidaRef.current.requestFullscreen().catch(() => {
          setPantallaCompleta((prev) => !prev);
        });
      } else {
        setPantallaCompleta((prev) => !prev);
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setPantallaCompleta(false);
    }
  };

  useEffect(() => {
    const alCambiarFullscreen = () => {
      setPantallaCompleta(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", alCambiarFullscreen);
    return () => document.removeEventListener("fullscreenchange", alCambiarFullscreen);
  }, []);

  useEffect(() => {
    if (!proyectoId) return undefined;
    let vigente = true;

    async function cargar() {
      try {
        setCargando(true);
        setError("");
        const datos = await listarMisAvances(proyectoId);
        if (!vigente) return;
        setPermisos(datos.permisos);
        setVersiones(datos.versiones || []);
        setVersionId(datos.versiones?.[0]?.id || "");
        if (!datos.versiones?.length) {
          setCargando(false);
        }
      } catch (excepcion) {
        if (vigente) {
          setError(excepcion.message);
          setCargando(false);
        }
      }
    }

    cargar();
    return () => {
      vigente = false;
    };
  }, [proyectoId]);

  useEffect(() => {
    if (!proyectoId || !versionId) return undefined;
    let vigente = true;

    async function cargarDetalle() {
      try {
        setCargando(true);
        const datos = await obtenerMiAvance(proyectoId, versionId);
        if (!vigente) return;
        setDetalle(datos);
        setPermisos(datos.permisos);
        setComentarios(datos.comentarios || []);
        setError("");
      } catch (excepcion) {
        if (vigente) setError(excepcion.message);
      } finally {
        if (vigente) setCargando(false);
      }
    }

    cargarDetalle();
    return () => {
      vigente = false;
    };
  }, [proyectoId, versionId]);

  const bloqueado = Boolean(permisos && permisos.puede_copiar_texto === false);

  // Bloqueo real de copia, clic derecho, atajos e impresión.
  useEffect(() => {
    if (!bloqueado) return undefined;
    const zona = zonaProtegidaRef.current;
    if (!zona) return undefined;

    const cancelar = (evento) => evento.preventDefault();
    const atajos = (evento) => {
      const tecla = String(evento.key || "").toLowerCase();
      if ((evento.ctrlKey || evento.metaKey) && ["c", "x", "a", "p", "s"].includes(tecla)) {
        evento.preventDefault();
        mostrarAviso("La copia y la impresión se habilitan al regularizar tus cuotas.");
      }
    };

    zona.addEventListener("copy", cancelar);
    zona.addEventListener("cut", cancelar);
    zona.addEventListener("contextmenu", cancelar);
    zona.addEventListener("dragstart", cancelar);
    document.addEventListener("keydown", atajos);
    document.body.classList.add("tesis-bloqueada");

    return () => {
      zona.removeEventListener("copy", cancelar);
      zona.removeEventListener("cut", cancelar);
      zona.removeEventListener("contextmenu", cancelar);
      zona.removeEventListener("dragstart", cancelar);
      document.removeEventListener("keydown", atajos);
      document.body.classList.remove("tesis-bloqueada");
    };
  }, [bloqueado, mostrarAviso]);

  const versionActual = useMemo(
    () => versiones.find((version) => version.id === versionId) || detalle?.version || null,
    [versiones, versionId, detalle],
  );

  const descargar = async (formato) => {
    if (!permisos?.puede_descargar_archivos) {
      mostrarAviso("Descarga bloqueada: regulariza tus cuotas para obtener el archivo.");
      return;
    }
    setDescargando(formato);
    try {
      const nombre = `tesis_v${versionActual?.numero_version || 1}`;
      await descargarMiAvance(proyectoId, versionId, formato, nombre);
      mostrarAviso(`Archivo .${formato} descargado.`);
    } catch (excepcion) {
      mostrarAviso(excepcion.message);
    } finally {
      setDescargando(null);
    }
  };

  const enviarComentario = async () => {
    const limpio = textoComentario.trim();
    if (!limpio || !versionId) return;
    setEnviandoComentario(true);
    try {
      const nuevo = await comentarAvance(proyectoId, versionId, limpio);
      setComentarios((previos) => [nuevo, ...previos]);
      setTextoComentario("");
      mostrarAviso("Observación enviada a tu asesor.");
    } catch (excepcion) {
      mostrarAviso(excepcion.message);
    } finally {
      setEnviandoComentario(false);
    }
  };

  if (cargando && !detalle) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Cargando tus avances…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
        <AlertTriangle className="mx-auto mb-2 h-6 w-6 text-amber-600" />
        <p className="text-sm font-semibold text-amber-900">{error}</p>
      </div>
    );
  }

  if (!versiones.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <FileText className="mx-auto mb-3 h-8 w-8 text-slate-300" />
        <h3 className="text-base font-bold text-slate-800">Todavía no hay avances publicados</h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
          Cuando tu asesor publique un avance, aparecerá aquí en formato de hoja A4 para que lo revises.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <style>{`@media print { .tesis-bloqueada { display: none !important; } }`}</style>

      {/* Cabecera */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700">
              <Eye className="h-3 w-3" /> Solo lectura
            </span>
            <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[#0F265C]">
              {detalle?.titulo_proyecto || "Mi tesis"}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {versionActual?.titulo_version}
              {versionActual?.created_at ? ` · ${formatearFecha(versionActual.created_at)}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={versionId}
              onChange={(evento) => setVersionId(evento.target.value)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-700"
            >
              {versiones.map((version) => (
                <option key={version.id} value={version.id}>
                  v{version.numero_version} · {version.titulo_version}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => descargar("docx")}
              disabled={!permisos?.puede_descargar_archivos || descargando === "docx"}
              title={
                permisos?.puede_descargar_archivos
                  ? "Descargar Word"
                  : "Descarga bloqueada por cuota vencida"
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F265C] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#071b33] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {descargando === "docx" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : permisos?.puede_descargar_archivos ? (
                <Download className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              Word
            </button>

            <button
              type="button"
              onClick={() => descargar("pdf")}
              disabled={!permisos?.puede_descargar_archivos || descargando === "pdf"}
              title={
                permisos?.puede_descargar_archivos
                  ? "Descargar PDF"
                  : "Descarga bloqueada por cuota vencida"
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#0F265C] px-3 text-xs font-semibold text-[#0F265C] transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-400"
            >
              {descargando === "pdf" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : permisos?.puede_descargar_archivos ? (
                <Download className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              PDF
            </button>

            <Link
              to={`/mensajes?consulta=${encodeURIComponent(
                `Hola estimado asesor, tengo una consulta sobre el avance v${versionActual?.numero_version || 1} (${versionActual?.titulo_version || "tesis"}): `
              )}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0F265C] hover:bg-slate-50 hover:text-[#0F265C]"
              title="Llevar una consulta de este avance al chat directo con tu asesor"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#0F265C]" />
              <span className="hidden sm:inline">Consultar en chat</span>
            </Link>
          </div>
        </div>

        {versionActual && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-semibold text-slate-600">
              {ETIQUETA_TIPO[versionActual.tipo_version] || "Avance"}
            </span>
            <span>{versionActual.conteo_palabras?.toLocaleString("es-PE")} palabras</span>
            {versionActual.entregable_nombre && <span>· {versionActual.entregable_nombre}</span>}
          </div>
        )}
      </div>

      {/* Candado */}
      {bloqueado && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-amber-900">
              Vista previa: copia y descarga bloqueadas
            </p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-amber-800">
              {permisos?.mensaje}
            </p>
            {permisos?.monto_vencido > 0 && (
              <p className="mt-1 text-[11.5px] font-semibold text-amber-900">
                Saldo vencido: S/ {permisos.monto_vencido.toFixed(2)}
                {permisos.cuotas_vencidas
                  ? ` · ${permisos.cuotas_vencidas} cuota(s)`
                  : ""}
              </p>
            )}
          </div>
        </div>
      )}

      {!bloqueado && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[12px] text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Tus cuotas están al día: puedes copiar el texto y descargar tu tesis.
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        {/* Documento con barra de Zoom y Pantalla Completa */}
        <div className="flex flex-col">
          {/* Barra de herramientas de visualización */}
          <div className="mb-2.5 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 shadow-2xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 mr-1">Zoom:</span>
              <button
                type="button"
                onClick={() => cambiarZoom(-10)}
                disabled={zoom <= 60}
                title="Alejar (Zoom -)"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(100)}
                title="Restablecer al 100%"
                className="h-7 min-w-[52px] px-1 text-center font-mono text-[11.5px] font-semibold rounded-md border border-slate-200 hover:bg-slate-100 transition"
              >
                {zoom}%
              </button>
              <button
                type="button"
                onClick={() => cambiarZoom(10)}
                disabled={zoom >= 140}
                title="Acercar (Zoom +)"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Selector de modo lectura */}
            <div className="flex items-center gap-1 border-x border-slate-200 px-2 sm:px-3">
              <span className="text-[11px] font-semibold text-slate-500 mr-0.5 hidden md:inline">Lectura:</span>
              <button
                type="button"
                onClick={() => setTemaLectura("blanco")}
                title="Modo Normal (Hoja blanca)"
                className={`h-6 px-2 rounded text-[11px] font-medium transition ${
                  temaLectura === "blanco"
                    ? "bg-slate-100 text-slate-900 font-bold shadow-2xs border border-slate-300"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => setTemaLectura("sepia")}
                title="Modo Sepia (Papel cálido para descansar la vista)"
                className={`h-6 px-2 rounded text-[11px] font-medium transition ${
                  temaLectura === "sepia"
                    ? "bg-[#fbf0d9] text-[#433422] font-bold shadow-2xs border border-[#edd7af]"
                    : "text-slate-500 hover:text-[#433422]"
                }`}
              >
                Sepia
              </button>
              <button
                type="button"
                onClick={() => setTemaLectura("oscuro")}
                title="Modo Oscuro (Para leer de noche)"
                className={`h-6 px-2 rounded text-[11px] font-medium transition ${
                  temaLectura === "oscuro"
                    ? "bg-slate-900 text-slate-100 font-bold shadow-2xs border border-slate-700"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Oscuro
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={alternarPantallaCompleta}
                title={pantallaCompleta ? "Salir de pantalla completa" : "Ver en pantalla completa"}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 text-[11.5px] font-medium text-slate-700 hover:bg-slate-100 transition"
              >
                {pantallaCompleta ? (
                  <>
                    <Minimize2 className="h-3.5 w-3.5 text-rose-600" /> Salir
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3.5 w-3.5 text-slate-600" /> Pantalla completa
                  </>
                )}
              </button>
            </div>
          </div>

          <div
            ref={zonaProtegidaRef}
            className={`overflow-auto rounded-2xl border transition-all ${
              pantallaCompleta
                ? "fixed inset-0 z-50 h-screen w-screen max-h-none rounded-none p-6 " +
                  (temaLectura === "oscuro"
                    ? "bg-slate-950 border-slate-800"
                    : temaLectura === "sepia"
                      ? "bg-[#e2d5bd] border-[#d5c5a8]"
                      : "bg-slate-800/95 border-slate-700")
                : "max-h-[75vh] p-3 sm:p-5 " +
                  (temaLectura === "oscuro"
                    ? "bg-slate-900/95 border-slate-800"
                    : temaLectura === "sepia"
                      ? "bg-[#ede2cb] border-[#e2ceaa]"
                      : "bg-slate-200/70 border-slate-200")
            }`}
          >
            {pantallaCompleta && (
              <div className="sticky top-0 z-30 mb-4 flex items-center justify-between rounded-xl bg-slate-900/90 px-4 py-2 text-white shadow-lg backdrop-blur-xs">
                <span className="text-xs font-semibold">
                  v{versionActual?.numero_version || 1} &middot; {versionActual?.titulo_version} ({zoom}%)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cambiarZoom(-10)}
                    disabled={zoom <= 60}
                    className="rounded p-1 text-slate-300 hover:bg-slate-700 hover:text-white"
                    title="Alejar"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(100)}
                    className="rounded px-2 py-0.5 text-xs font-mono text-slate-300 hover:bg-slate-700 hover:text-white"
                    title="Restablecer"
                  >
                    {zoom}%
                  </button>
                  <button
                    type="button"
                    onClick={() => cambiarZoom(10)}
                    disabled={zoom >= 140}
                    className="rounded p-1 text-slate-300 hover:bg-slate-700 hover:text-white"
                    title="Acercar"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={alternarPantallaCompleta}
                    className="ml-2 inline-flex items-center gap-1 rounded bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    <Minimize2 className="h-3.5 w-3.5" /> Salir
                  </button>
                </div>
              </div>
            )}
            <div
              style={{ zoom: `${zoom}%` }}
              className="flex justify-center transition-all duration-150"
            >
              {detalle ? (
                <HojaTesisCliente
                  contenido={detalle.contenido}
                  configuracion={detalle.configuracion_pagina}
                  bloqueado={bloqueado}
                  tema={temaLectura}
                />
              ) : (
                <div className="flex h-40 items-center justify-center text-slate-500">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Cargando el avance…
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Comentarios */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-3">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            <MessageSquare className="h-3.5 w-3.5" /> Observaciones
          </h4>

          <div className="mt-2">
            <textarea
              rows={3}
              value={textoComentario}
              onChange={(evento) => setTextoComentario(evento.target.value)}
              placeholder="Escribe una observación para tu asesor."
              className="w-full resize-none rounded-lg border border-slate-200 px-2.5 py-2 text-[12px] text-slate-700 outline-none focus:border-[#0F265C]"
            />
            <button
              type="button"
              onClick={enviarComentario}
              disabled={enviandoComentario || !textoComentario.trim()}
              className="mt-1.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F265C] px-2 py-2 text-[11.5px] font-semibold text-white hover:bg-[#071b33] disabled:opacity-50"
            >
              {enviandoComentario ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Enviar observación
            </button>
            <div className="mt-2 text-center">
              <Link
                to={`/mensajes?consulta=${encodeURIComponent(
                  `Estimado asesor, tengo una duda sobre el avance v${versionActual?.numero_version || 1}: `
                )}`}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F265C] hover:underline"
              >
                <MessageCircle className="h-3 w-3" />
                ¿Dudas complejas? Escríbele al chat
              </Link>
            </div>
          </div>

          <div className="mt-3 max-h-[45vh] space-y-2 overflow-y-auto">
            {!comentarios.length && (
              <p className="text-[11.5px] text-slate-400">
                Aún no hay observaciones en este avance.
              </p>
            )}
            {comentarios.map((comentario) => (
              <div
                key={comentario.id}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"
              >
                <p className="text-[10px] font-bold text-slate-700">
                  {comentario.autor_nombre || "Usuario"}
                  <span className="ml-1 font-normal text-slate-400">
                    {comentario.autor_tipo === "CLIENTE" ? "· Tú" : "· Asesor"}
                  </span>
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-600">
                  {comentario.texto}
                </p>
                {comentario.estado === "RESUELTO" && (
                  <span className="mt-1 inline-flex items-center gap-1 text-[9.5px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-2.5 w-2.5" /> Resuelto
                  </span>
                )}
              </div>
            ))}
          </div>
        </aside>
      </div>

      {aviso && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-[12px] text-white shadow-xl">
          {aviso}
        </div>
      )}
    </div>
  );
}
