import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CalendarClock,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Loader2,
  MessageCircle,
  ShieldCheck,
  FolderOpen,
  Sparkles,
  FileEdit,
  Trash2,
} from "lucide-react";
import { obtenerProyectoDeMiCartera } from "@/servicios/servicioAsesorPortal";
import {
  anularVersion,
  eliminarHitoCronograma,
  listarVersiones,
  obtenerDocumento,
} from "@/servicios/servicioEditorTesisPortal";
import { Tarjeta } from "@/componentes/comunes/Tarjeta";

const ESTILOS_SEMAFORO = {
  rojo: "bg-rose-50 text-rose-700 border-rose-200/80 shadow-xs",
  ambar: "bg-amber-50 text-amber-800 border-amber-300/80 shadow-xs",
  verde: "bg-emerald-50 text-emerald-800 border-emerald-300/80 shadow-xs",
  azul: "bg-blue-50 text-[#0F265C] border-blue-200 shadow-xs",
  gris: "bg-slate-100 text-slate-700 border-slate-200 shadow-xs",
};

function Dato({ icono: Icono, etiqueta, valor }) {
  if (!valor) return null;
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3 transition-colors hover:border-[#D4AF37]/30 hover:bg-white">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0F265C] border border-[#D4AF37]/25 shadow-xs">
        <Icono className="h-4 w-4" strokeWidth={2} />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {etiqueta}
        </p>
        <p className="mt-0.5 break-words text-[13.5px] font-bold text-slate-800 leading-snug">
          {valor}
        </p>
      </div>
    </div>
  );
}

function obtenerPrimerNombre(nombre) {
  if (!nombre) return "Tesista";
  return nombre.trim().split(" ")[0];
}

function formatearFechaCorta(valor) {
  if (!valor) return "";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "";
  return fecha.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function sanitizarTituloTesis(titulo, nombreCompleto) {
  if (!titulo) return "Proyecto de tesis";
  if (nombreCompleto) {
    const primer = obtenerPrimerNombre(nombreCompleto);
    return titulo.split(nombreCompleto).join(primer);
  }
  return titulo;
}

export default function ProyectoAsesor() {
  const { proyectoId } = useParams();
  const navegar = useNavigate();
  const [proyecto, setProyecto] = useState(null);
  const [avances, setAvances] = useState([]);
  const [documentoId, setDocumentoId] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Se reutiliza al retirar: tras borrar un avance o un entregable hay que
  // volver a pedir la ficha para que las listas reflejen lo que queda.
  const cargarFicha = useCallback(async () => {
    const [datos, datosEditor] = await Promise.all([
      obtenerProyectoDeMiCartera(proyectoId),
      // Los avances del editor son un registro distinto de los entregables.
      // Se piden aparte para poder listarlos en la ficha sin abrir el editor.
      obtenerDocumento(proyectoId)
        .then(async (respuesta) => ({
          documentoId: respuesta.documento.id,
          versiones: await listarVersiones(respuesta.documento.id),
        }))
        .catch(() => ({ documentoId: null, versiones: [] })),
    ]);
    setProyecto(datos);
    setDocumentoId(datosEditor.documentoId);
    setAvances(
      (datosEditor.versiones || []).filter((version) => version.visible_para_cliente),
    );
  }, [proyectoId]);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);

    cargarFicha()
      .catch((errorDeCarga) => {
        if (vigente) setError(errorDeCarga.message);
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [cargarFicha]);

  /**
   * Retira un avance publicado. No se borra: se anula y deja de verse en el
   * portal del cliente, conservando quién lo retiró y por qué.
   */
  const retirarAvance = async (avance) => {
    if (!documentoId) return;
    const motivo = window.prompt(
      `¿Retirar el avance «${avance.titulo_version}» (v${avance.numero_version})?\n\n` +
        "Dejará de verse en el portal del cliente. El historial se conserva.\n\n" +
        "Motivo (opcional):",
      "",
    );
    if (motivo === null) return; // canceló
    try {
      await anularVersion(documentoId, avance.id, motivo);
      await cargarFicha();
    } catch (excepcion) {
      setError(excepcion.message);
    }
  };

  /** Quita un entregable: si es un plan vacío se borra; si tiene historia, se anula. */
  const retirarEntregable = async (entregable) => {
    const confirmado = window.confirm(
      `¿Quitar «${entregable.capitulo_o_hito}» de los entregables?\n\n` +
        "Si ya tiene archivo o versiones, se conserva el historial y solo deja de listarse.",
    );
    if (!confirmado) return;
    try {
      await eliminarHitoCronograma(proyectoId, entregable.id);
      await cargarFicha();
    } catch (excepcion) {
      setError(excepcion.message);
    }
  };

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-sm text-slate-500">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-lg border border-[#D4AF37]/30">
          <Loader2 className="h-6 w-6 animate-spin text-[#0F265C]" />
        </div>
        <span className="font-semibold text-slate-700">Cargando expediente del asesorado...</span>
      </div>
    );
  }

  if (error || !proyecto) {
    return (
      <Tarjeta className="border-l-4 border-l-rose-500 p-6 shadow-md">
        <div className="flex items-start gap-3.5">
          <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              No pudimos mostrar este proyecto
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {error ?? "El proyecto no existe o no tienes permisos sobre él."}
            </p>
            <button
              type="button"
              onClick={() => navegar("/asesor")}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#0F265C] hover:text-[#D4AF37] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Volver a mis proyectos
            </button>
          </div>
        </div>
      </Tarjeta>
    );
  }

  const estilo =
    ESTILOS_SEMAFORO[proyecto.semaforo?.color] ?? ESTILOS_SEMAFORO.gris;
  const avance = Math.max(0, Math.min(100, proyecto.porcentaje_avance ?? 0));
  const fechaLimite = proyecto.fecha_limite
    ? new Date(proyecto.fecha_limite).toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navegar("/asesor")}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200/60 hover:text-[#0F265C] transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a mis proyectos asignados
        </button>
      </div>

      {/* --- HERO HEADER ASESOR PROYECTO --- */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#071739] via-[#0F265C] to-[#1E3A8A] p-6 sm:p-8 text-white shadow-xl shadow-blue-950/20 border border-[#D4AF37]/30">
        <div className="absolute -right-8 -top-8 h-44 w-44 rounded-full bg-[#D4AF37]/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-xs font-bold text-[#F3E5AB]">
              <Sparkles className="h-3.5 w-3.5 text-[#EAB308]" />
              <span>Expediente {proyecto.codigo_expediente}</span>
              <span>&middot;</span>
              <span>{obtenerPrimerNombre(proyecto.cliente_nombre)}</span>
            </div>
            <h1 className="mt-3 font-display text-xl sm:text-2xl font-black tracking-tight text-white leading-snug">
              {sanitizarTituloTesis(proyecto.titulo_tesis || proyecto.tema_tesis, proyecto.cliente_nombre)}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="rounded-full bg-white/10 border border-[#D4AF37]/40 px-3 py-1 text-xs font-bold text-[#FCEEB5] backdrop-blur-sm">
              <ShieldCheck className="inline h-3.5 w-3.5 mr-1 text-[#EAB308]" />
              Solo Nombres Visibles
            </span>
            <span className={`rounded-full border px-3 py-1 text-xs font-bold ${estilo}`}>
              {proyecto.semaforo?.etiqueta ?? proyecto.estado}
            </span>
          </div>
        </div>

        {/* Acciones internas: la ficha actual y el acceso al editor de tesis */}
        <div className="relative z-10 mt-6 flex gap-2 border-t border-white/15 pt-4">
          {/* El chat dejó de incrustarse en esta ficha: tiene su propio módulo
              con la lista de clientes. Este botón es el atajo a esa charla. */}
          <button
            type="button"
            onClick={() =>
              navegar(`/asesor/mensajes?proyecto=${proyecto.proyecto_id}`)
            }
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#071b33] shadow-md transition-all hover:brightness-105 active:scale-95"
          >
            <MessageCircle className="h-4 w-4" />
            Conversación con {proyecto.cliente_nombre ?? "el cliente"}
          </button>
          {/* El editor de tesis es una pantalla completa aparte (lienzo A4, cinta
              de opciones y paneles), asi que esta pestana navega en vez de
              cambiar de contenido aqui dentro. */}
          <button
            type="button"
            onClick={() => navegar(`/asesor/${proyecto.proyecto_id}/editor`)}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-white/20"
          >
            <FileEdit className="h-4 w-4" />
            Editor de Tesis (Word / APA 7)
            <span className="rounded-full bg-[#D4AF37]/25 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#F3E5AB]">
              Abrir
            </span>
          </button>
        </div>
      </div>

      {/* --- CONTENIDO CONDICIONAL POR PESTAÑA --- */}
      {/* --- CONTENIDO DE LA FICHA --- */}
      <div className="space-y-6 animate-aparicion-suave">
          {/* --- DATOS GENERALES --- */}
          <Tarjeta className="p-6 shadow-md border-t-4 border-t-[#D4AF37]">
            <h3 className="font-display text-[15px] font-bold text-[#0F265C] mb-4">
              Ficha Técnica de la Tesis
            </h3>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Dato icono={BookOpen} etiqueta="Tesista Asignado" valor={obtenerPrimerNombre(proyecto.cliente_nombre)} />
              <Dato icono={GraduationCap} etiqueta="Universidad" valor={proyecto.universidad} />
              <Dato icono={GraduationCap} etiqueta="Carrera / Programa" valor={proyecto.carrera} />
              <Dato icono={CalendarClock} etiqueta="Fecha Límite Pactada" valor={fechaLimite} />
              <Dato icono={FileText} etiqueta="Estado del Proyecto" valor={proyecto.estado_etiqueta} />
            </div>
          </Tarjeta>

          {/* --- AVANCES PUBLICADOS DESDE EL EDITOR --- */}
          {/* Los entregables y los avances del editor son registros distintos:
              este bloque existe para que el asesor vea lo que el tesista ya
              tiene disponible sin tener que abrir el editor. */}
          <Tarjeta className="p-6 shadow-md border-t-4 border-t-[#0F265C]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0F265C] border border-[#D4AF37]/25">
                  <Eye className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="font-display text-[15px] font-bold text-[#0F265C]">
                    Avances publicados al cliente
                  </h3>
                  <p className="text-xs text-slate-500">
                    Versiones del editor que el tesista ya puede ver en su portal.
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                {avances.length} avance(s)
              </span>
            </div>

            {avances.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-sm text-slate-500">
                <Eye className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 font-medium">Aún no hay avances visibles para el cliente.</p>
                <p className="text-xs text-slate-400">
                  Publica uno desde el editor para que aparezca en el portal del tesista.
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {avances.map((avance) => (
                  <li
                    key={avance.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all hover:border-[#D4AF37]/50 hover:shadow-sm"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900">
                        {avance.titulo_version}
                      </p>
                      <p className="text-xs text-slate-500">
                        v{avance.numero_version}
                        {avance.created_at ? ` · ${formatearFechaCorta(avance.created_at)}` : ""}
                        {avance.conteo_palabras ? ` · ${avance.conteo_palabras} palabras` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => retirarAvance(avance)}
                        title="Retirar este avance: deja de verse en el portal del cliente"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500 active:scale-95"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navegar(`/asesor/${proyecto.proyecto_id}/editor`)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F265C]/20 bg-white px-3.5 py-2 text-xs font-bold text-[#0F265C] transition-all hover:border-[#D4AF37] hover:bg-slate-50 active:scale-95"
                      >
                        <FileEdit className="h-3.5 w-3.5 text-[#D4AF37]" />
                        Abrir en el editor
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>

          {/* --- ENTREGABLES --- */}
          <Tarjeta className="p-6 shadow-md transition-all hover:border-[#D4AF37]/40 hover:shadow-lg">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0F265C] border border-[#D4AF37]/25">
                  <FileText className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="font-display text-[15px] font-bold text-[#0F265C]">
                    Entregables y Versiones Oficiales
                  </h3>
                  <p className="text-xs text-slate-500">
                    Documentos registrados como hitos del proyecto.
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                {proyecto.entregables?.length ?? 0} entregable(s)
              </span>
            </div>

            {(proyecto.entregables ?? []).length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-sm text-slate-500">
                <FolderOpen className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 font-medium">No hay entregables registrados en este proyecto.</p>
                <p className="text-xs text-slate-400">
                  Puedes publicar entregables directamente desde el editor Word en la pestaña superior.
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {(proyecto.entregables ?? []).map((entregable) => (
                  <li
                    key={entregable.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all hover:border-[#D4AF37]/50 hover:shadow-sm"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900">
                        {entregable.capitulo_o_hito}
                      </p>
                      <p className="text-xs text-slate-500">
                        Versión {entregable.numero_version} &middot; {entregable.estado}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {entregable.archivo_url && (
                        <a
                          href={entregable.archivo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F265C] to-[#1E3A8A] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-all hover:shadow-md hover:brightness-110 active:scale-95"
                        >
                          <Download className="h-3.5 w-3.5 text-[#D4AF37]" />
                          Descargar
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => retirarEntregable(entregable)}
                        title="Quitar este entregable"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500 active:scale-95"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>
      </div>
    </div>
  );
}
