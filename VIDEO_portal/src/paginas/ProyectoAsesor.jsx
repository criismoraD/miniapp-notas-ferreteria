import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CalendarClock,
  FileText,
  GraduationCap,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  FileEdit,
} from "lucide-react";
import { obtenerProyectoDeMiCartera } from "@/servicios/servicioAsesorPortal";
import { BaulArchivosProyecto } from "@/componentes/comunes/BaulArchivosProyecto";
import {
  anularVersion,
  eliminarHitoCronograma,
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
  const [documentoId, setDocumentoId] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // La ficha ya no pide la lista de versiones: el baúl unificado es la única
  // fuente de archivos. Solo se necesita el id del documento del editor para
  // poder anular una versión publicada por error desde el propio baúl.
  const cargarFicha = useCallback(async () => {
    const [datos, idDocumento] = await Promise.all([
      obtenerProyectoDeMiCartera(proyectoId),
      obtenerDocumento(proyectoId)
        .then((respuesta) => respuesta.documento.id)
        .catch(() => null),
    ]);
    setProyecto(datos);
    setDocumentoId(idDocumento);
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
   * Retira un avance oficial desde el propio baúl, que ahora es el único
   * sitio donde se listan archivos. Las versiones del editor se ANULAN (se
   * conserva el historial y quién lo retiró) y los entregables se quitan del
   * hito; en ambos casos el cliente deja de verlos.
   *
   * Devuelve true solo cuando hubo un cambio, para que el baúl no se recargue
   * innecesariamente si el asesor cancela el diálogo.
   */
  const retirarArchivoDelBaul = async (archivo) => {
    const [origen, referencia] = String(archivo.id).split(":", 2);
    const titulo = archivo.titulo || archivo.nombre || "este archivo";

    if (origen === "version") {
      if (!documentoId) {
        throw new Error("No se pudo identificar el documento del editor.");
      }
      const motivo = window.prompt(
        `¿Retirar «${titulo}»?\n\n` +
          "Dejará de verse en el portal del cliente. El historial se conserva.\n\n" +
          "Motivo (opcional):",
        "",
      );
      if (motivo === null) return false;
      await anularVersion(documentoId, referencia, motivo);
      return true;
    }

    if (origen === "entregable") {
      const confirmado = window.confirm(
        `¿Quitar «${titulo}» de los entregables?\n\n` +
          "Si ya tiene archivo o versiones, se conserva el historial y solo deja de listarse.",
      );
      if (!confirmado) return false;
      await eliminarHitoCronograma(proyectoId, referencia);
      return true;
    }

    throw new Error("Este archivo no se puede retirar desde el baúl.");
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

        {/* Acciones: atajo al chat del proyecto y acceso al editor de tesis */}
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
          {/* El editor de tesis es una pantalla completa aparte (lienzo A4,
              cinta de opciones y paneles), asi que navega a su propia ruta. */}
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

      {/* --- FICHA TÉCNICA + ÚNICO BAÚL DE ARCHIVOS --- */}
      <div className="space-y-6 animate-aparicion-suave">
        {/* --- DATOS GENERALES: banda compacta, no otra tarjeta de archivos --- */}
        <Tarjeta className="p-5 shadow-md border-t-4 border-t-[#D4AF37]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-[15px] font-bold text-[#0F265C]">
              Ficha Técnica de la Tesis
            </h3>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Avance
              </span>
              <span className="font-display text-base font-black text-[#0F265C]">
                {avance}%
              </span>
            </div>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 border border-slate-200/70">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0F265C] to-[#D4AF37] transition-all duration-700"
              style={{ width: `${avance}%` }}
              role="progressbar"
              aria-valuenow={avance}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Avance de la tesis"
            />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Dato icono={BookOpen} etiqueta="Tesista Asignado" valor={obtenerPrimerNombre(proyecto.cliente_nombre)} />
            <Dato icono={GraduationCap} etiqueta="Universidad" valor={proyecto.universidad} />
            <Dato icono={GraduationCap} etiqueta="Carrera / Programa" valor={proyecto.carrera} />
            <Dato icono={CalendarClock} etiqueta="Fecha Límite Pactada" valor={fechaLimite} />
            <Dato icono={FileText} etiqueta="Estado del Proyecto" valor={proyecto.estado_etiqueta} />
          </div>
        </Tarjeta>

        {/* --- ÚNICO ESPACIO DE ARCHIVOS --- */}
        {/* Antes se apilaban tres listas: "Avances publicados al cliente",
            "Entregables y Versiones Oficiales" y el baúl. Mostraban los mismos
            registros con filtros distintos y el asesor veía cosas que el
            cliente no. Ahora queda una sola lista: la misma que ve el cliente
            (mismo servicio, mismo filtro de visibilidad). No se envuelve en
            otra Tarjeta porque el baúl ya trae su propia cabecera. */}
        <section aria-label="Baúl de archivos del proyecto">
          <BaulArchivosProyecto
            proyectoId={proyectoId}
            alRetirarArchivo={retirarArchivoDelBaul}
          />
        </section>
      </div>
    </div>
  );
}
