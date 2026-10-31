import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2,
  AlertCircle,
  MessageCircle,
  FolderOpen,
  GraduationCap,
  BookOpen,
  FileText,
  Download,
  UserCircle2,
  CalendarClock,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Clock,
  Eye,
  CheckCircle2,
  Printer,
  FolderArchive,
} from "lucide-react";
import { obtenerMiExpediente } from "@/servicios/servicioExpedientePortal";
import { Tarjeta } from "@/componentes/comunes/Tarjeta";
import { VisorTesisCliente } from "@/componentes/comunes/VisorTesisCliente";
import { BaulArchivosExpediente } from "@/componentes/comunes/BaulArchivosExpediente";
import { Marca } from "@/componentes/comunes/Marca";

const ESTILOS_SEMAFORO = {
  rojo: "bg-rose-50 text-rose-700 border-rose-200/80 shadow-xs",
  ambar: "bg-amber-50 text-amber-800 border-amber-300/80 shadow-xs",
  verde: "bg-emerald-50 text-emerald-800 border-emerald-300/80 shadow-xs",
  azul: "bg-blue-50 text-[#0F265C] border-blue-200 shadow-xs",
  gris: "bg-slate-100 text-slate-700 border-slate-200 shadow-xs",
};

const ETIQUETAS_GRADO = {
  PREGRADO: "Pregrado",
  BACHILLER: "Bachiller",
  TITULO: "Título Profesional",
  POSGRADO: "Posgrado",
  MAESTRIA: "Maestría",
  DOCTORADO: "Doctorado",
};

function BarraDeAvance({ porcentaje }) {
  const valor = Math.max(0, Math.min(100, porcentaje ?? 0));
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Avance acumulado de la tesis
        </span>
        <div className="flex items-baseline gap-1">
          <span className="font-display text-2xl font-black text-[#0F265C]">{valor}</span>
          <span className="font-display text-sm font-bold text-[#D4AF37]">%</span>
        </div>
      </div>
      <div
        className="h-3 w-full overflow-hidden rounded-full bg-slate-100 p-0.5 border border-slate-200/80 shadow-inner"
        role="progressbar"
        aria-valuenow={valor}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Avance de la tesis"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#0F265C] via-[#1E3A8A] to-[#D4AF37] transition-all duration-700 shadow-sm"
          style={{ width: `${valor}%` }}
        />
      </div>
    </div>
  );
}

const HITOS_TESIS = [
  { etapa: 1, titulo: "Plan de Tesis", umbral: 20 },
  { etapa: 2, titulo: "Cap. I y II: Marco Teórico", umbral: 45 },
  { etapa: 3, titulo: "Cap. III: Metodología", umbral: 70 },
  { etapa: 4, titulo: "Resultados y Conclusiones", umbral: 90 },
  { etapa: 5, titulo: "Informe Final y Sustentación", umbral: 100 },
];

function LineaDeTiempoHitos({ porcentaje = 0 }) {
  const valor = Math.max(0, Math.min(100, porcentaje ?? 0));
  return (
    <div className="mt-6 pt-5 border-t border-slate-100">
      <div className="flex items-center justify-between mb-3.5">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Ruta Académica del Proyecto
        </span>
        <span className="text-[11px] font-semibold text-[#0F265C] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
          5 Etapas Clave
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
        {HITOS_TESIS.map((hito, indice) => {
          const completado = valor >= hito.umbral;
          const previoCompletado = indice === 0 ? true : valor >= HITOS_TESIS[indice - 1].umbral;
          const enCurso = !completado && previoCompletado;

          return (
            <div
              key={hito.etapa}
              className={`relative rounded-xl border p-3 transition-all ${
                completado
                  ? "border-emerald-200/90 bg-emerald-50/70 shadow-2xs"
                  : enCurso
                    ? "border-[#D4AF37] bg-gradient-to-b from-amber-50/90 to-white shadow-sm ring-2 ring-[#D4AF37]/25"
                    : "border-slate-200/70 bg-slate-50/40 opacity-75"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                    completado
                      ? "bg-emerald-600 text-white"
                      : enCurso
                        ? "bg-[#0F265C] text-[#F3E5AB]"
                        : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {completado ? <CheckCircle2 className="h-3.5 w-3.5" /> : hito.etapa}
                </span>
                <span
                  className={`text-[9.5px] font-bold uppercase tracking-wider truncate ${
                    completado
                      ? "text-emerald-700"
                      : enCurso
                        ? "text-[#0F265C]"
                        : "text-slate-400"
                  }`}
                >
                  {completado ? "Completado" : enCurso ? "En desarrollo" : "Pendiente"}
                </span>
              </div>
              <p
                className={`mt-2 text-[11.5px] font-bold leading-snug line-clamp-2 ${
                  completado
                    ? "text-slate-800"
                    : enCurso
                      ? "text-[#0F265C]"
                      : "text-slate-500"
                }`}
              >
                {hito.titulo}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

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

function EtiquetaServicio({ children }) {
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-gradient-to-r from-blue-50/70 to-amber-50/80 px-3.5 py-1.5 text-[12.5px] font-bold text-[#0F265C] shadow-xs">
      <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
      {children}
    </li>
  );
}

export default function MiExpediente() {
  const [expediente, setExpediente] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [pestanaActiva, setPestanaActiva] = useState("expediente"); // "expediente" | "tesis"

  useEffect(() => {
    let vigente = true;
    obtenerMiExpediente()
      .then((datos) => {
        if (vigente) setExpediente(datos);
      })
      .catch((err) => {
        if (vigente) setError(err.message);
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-sm text-slate-500">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-lg border border-[#D4AF37]/30">
          <Loader2 className="h-6 w-6 animate-spin text-[#0F265C]" />
        </div>
        <span className="font-semibold text-slate-700">Cargando tu expediente académico...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Tarjeta className="border-l-4 border-l-rose-500 p-6 shadow-md">
        <div className="flex items-start gap-3.5">
          <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              No pudimos mostrar tu expediente
            </h2>
            <p className="mt-1 text-sm text-slate-600">{error}</p>
          </div>
        </div>
      </Tarjeta>
    );
  }

  if (!expediente?.tiene_expediente) {
    return (
      <Tarjeta className="border-t-4 border-t-[#D4AF37] p-10 text-center shadow-lg">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0F265C] border border-[#D4AF37]/30 shadow-sm">
          <UserCircle2 className="h-7 w-7" strokeWidth={1.75} />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
          Cuenta con perfil de asesor
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Tu cuenta está configurada como asesor académico. Gestiona tus tesis asignadas en la sección de proyectos.
        </p>
        <Link
          to="/asesor"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F265C] to-[#1E3A8A] px-5 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg hover:brightness-110"
        >
          Ir a Mis Proyectos
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Tarjeta>
    );
  }

  const estilosSemaforo =
    ESTILOS_SEMAFORO[expediente.semaforo?.color] ?? ESTILOS_SEMAFORO.gris;
  const fechaLimite = expediente.fecha_limite
    ? new Date(expediente.fecha_limite).toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : null;

  const diasRestantes = useMemo(() => {
    if (!expediente?.fecha_limite) return null;
    const fin = new Date(expediente.fecha_limite);
    const hoy = new Date();
    fin.setHours(0, 0, 0, 0);
    hoy.setHours(0, 0, 0, 0);
    return Math.round((fin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  }, [expediente?.fecha_limite]);

  return (
    <div className="space-y-6">
      {/* --- HERO HEADER EJECUTIVO (AZUL CORPORATIVO Y DORADO) --- */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#071739] via-[#0F265C] to-[#1E3A8A] p-6 sm:p-8 text-white shadow-xl shadow-blue-950/20 border border-[#D4AF37]/30">
        <div className="absolute -right-8 -top-8 h-44 w-44 rounded-full bg-[#D4AF37]/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-xs font-bold text-[#F3E5AB]">
              <Sparkles className="h-3.5 w-3.5 text-[#EAB308]" />
              <span>Expediente {expediente.codigo_expediente}</span>
              <span>&middot;</span>
              <span>{expediente.estado_etiqueta}</span>
            </div>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black tracking-tight text-white">
              Mi Expediente Académico
            </h1>
            <p className="mt-1 text-sm text-slate-200 max-w-xl">
              Monitoreo integral de tu tesis, entregables oficiales y avances publicados por tu asesor.
            </p>
            {diasRestantes !== null && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-xs ${
                    diasRestantes < 0
                      ? "bg-rose-500/30 text-rose-200 border border-rose-400/50"
                      : diasRestantes <= 15
                        ? "bg-amber-500/30 text-[#FCEEB5] border border-amber-400/50"
                        : "bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {diasRestantes < 0
                    ? `Plazo pactado superado hace ${Math.abs(diasRestantes)} día(s)`
                    : diasRestantes === 0
                      ? "Hoy es la fecha de entrega pactada"
                      : `Faltan ${diasRestantes} día(s) para la entrega pactada (${fechaLimite})`}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-3.5 py-2.5 text-xs font-bold text-white transition-all shadow-xs"
              title="Descargar o imprimir reporte formal de avance en PDF"
            >
              <Printer className="h-4 w-4 text-[#F3E5AB]" />
              <span className="hidden sm:inline">Imprimir Ficha de Estado</span>
            </button>

            <Link
              to="/mensajes"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#EAB308] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#071b33] shadow-md transition-all hover:brightness-105 active:scale-95"
            >
              <MessageCircle className="h-4 w-4" />
              Chat con Asesor
            </Link>
          </div>
        </div>

        {/* Pestañas de navegación interna */}
        <div className="relative z-10 mt-6 flex flex-wrap gap-2 border-t border-white/15 pt-4">
          <button
            type="button"
            onClick={() => setPestanaActiva("expediente")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              pestanaActiva === "expediente"
                ? "bg-[#D4AF37] text-[#071b33] shadow-md"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            Ficha del Expediente
          </button>
          <button
            type="button"
            onClick={() => setPestanaActiva("tesis")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              pestanaActiva === "tesis"
                ? "bg-[#D4AF37] text-[#071b33] shadow-md"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <Eye className="h-4 w-4" />
            Avances de mi Tesis
          </button>
          <button
            type="button"
            onClick={() => setPestanaActiva("archivos")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              pestanaActiva === "archivos"
                ? "bg-[#D4AF37] text-[#071b33] shadow-md"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <FolderArchive className="h-4 w-4" />
            Baúl de Archivos
          </button>
        </div>
      </div>

      {/* --- CONTENIDO CONDICIONAL POR PESTAÑA --- */}
      {pestanaActiva === "tesis" ? (
        <div className="animate-aparicion-suave">
          {expediente.proyecto_id ? (
            <VisorTesisCliente proyectoId={expediente.proyecto_id} />
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-900">
              Tu expediente todavía no tiene un proyecto académico asociado.
            </div>
          )}
        </div>
      ) : pestanaActiva === "archivos" ? (
        <div className="animate-aparicion-suave">
          <BaulArchivosExpediente versiones={expediente.versiones_publicadas} />
        </div>
      ) : (
        <div className="space-y-6 animate-aparicion-suave">
          {/* --- TARJETA PRINCIPAL DE PROYECTO Y AVANCE --- */}
          <Tarjeta className="relative overflow-hidden p-6 sm:p-7 border-t-4 border-t-[#D4AF37] shadow-lg shadow-slate-200/60 transition-all hover:shadow-xl">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Proyecto de Investigación
                </span>
                <h2 className="mt-1 font-display text-xl font-bold leading-snug text-[#0F265C]">
                  {expediente.titulo_tesis || expediente.tema_tesis}
                </h2>
              </div>
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${estilosSemaforo}`}
              >
                {expediente.semaforo?.etiqueta}
              </span>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100">
              <BarraDeAvance porcentaje={expediente.porcentaje_avance} />
              <LineaDeTiempoHitos porcentaje={expediente.porcentaje_avance} />
            </div>
          </Tarjeta>

          {/* --- GRILLA: DATOS DE TESIS Y ASESOR --- */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Datos de la tesis */}
            <Tarjeta className="p-6 shadow-md transition-all hover:border-[#D4AF37]/40 hover:shadow-lg">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0F265C] border border-[#D4AF37]/25">
                  <BookOpen className="h-4.5 w-4.5" />
                </div>
                <h3 className="font-display text-[15px] font-bold text-[#0F265C]">
                  Datos de la tesis
                </h3>
              </div>
              {expediente.universidad ||
              expediente.carrera ||
              expediente.grado_requerido ||
              fechaLimite ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <Dato icono={GraduationCap} etiqueta="Universidad" valor={expediente.universidad} />
                  <Dato icono={FolderOpen} etiqueta="Carrera / programa" valor={expediente.carrera} />
                  <Dato
                    icono={GraduationCap}
                    etiqueta="Grado Académico"
                    valor={
                      expediente.grado_requerido ? ETIQUETAS_GRADO[expediente.grado_requerido] : null
                    }
                  />
                  <Dato icono={CalendarClock} etiqueta="Fecha pactada" valor={fechaLimite} />
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-center text-xs leading-relaxed text-slate-500">
                  Tu ficha académica todavía no tiene universidad, carrera ni fecha pactada.
                  Coordínalo con tu asesor desde el chat.
                </p>
              )}
            </Tarjeta>

            {/* Mi Asesor Asignado */}
            <Tarjeta className="p-6 shadow-md transition-all hover:border-[#D4AF37]/40 hover:shadow-lg">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0F265C] border border-[#D4AF37]/25">
                    <UserCircle2 className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="font-display text-[15px] font-bold text-[#0F265C]">
                    Mi asesor asignado
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                  <ShieldCheck className="h-3 w-3" /> Privacidad protegida
                </span>
              </div>

              {expediente.asesor ? (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center gap-3.5 rounded-xl bg-slate-50/80 p-3.5 border border-slate-100">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#EAB308] to-[#D4AF37] font-display text-base font-black text-[#071b33] shadow-md ring-2 ring-white">
                      {(expediente.asesor.nombre_completo ?? "?").charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {expediente.asesor.nombre_completo}
                      </p>
                      <p className="text-xs font-semibold text-[#0F265C]">
                        {expediente.asesor.especialidad_carrera}
                        {expediente.asesor.grado_maximo &&
                          ` · ${ETIQUETAS_GRADO[expediente.asesor.grado_maximo] ?? expediente.asesor.grado_maximo}`}
                      </p>
                      {expediente.asesor.horario_disponibilidad && (
                        <p className="mt-1 flex items-center gap-1 text-[11.5px] text-slate-500 font-medium">
                          <Clock className="h-3 w-3 text-[#D4AF37]" />
                          Horario: {expediente.asesor.horario_disponibilidad}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <p className="text-xs text-slate-500">
                      ¿Deseas coordinar avances o enviar archivos?
                    </p>
                    <Link
                      to="/mensajes"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F265C] hover:text-[#D4AF37] transition-colors"
                    >
                      Abrir chat <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="mt-6 text-center py-6 text-sm text-slate-500">
                  <p>Tu asesor académico será asignado en breve por el equipo de coordinación.</p>
                </div>
              )}
            </Tarjeta>
          </div>

          {/* --- VERSIONES ENTREGADAS --- */}
          <Tarjeta className="p-6 shadow-md transition-all hover:border-[#D4AF37]/40 hover:shadow-lg">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0F265C] border border-[#D4AF37]/25">
                  <FileText className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="font-display text-[15px] font-bold text-[#0F265C]">
                    Versiones entregadas y validadas
                  </h3>
                  <p className="text-xs text-slate-500">
                    Historial de entregables formales aprobados por tu asesor.
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                {expediente.versiones_publicadas?.length ?? 0} versión(es)
              </span>
            </div>

            {(expediente.versiones_publicadas ?? []).length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-sm text-slate-500">
                <FolderOpen className="mx-auto h-8 w-8 text-slate-400" />
                {/* Un avance del editor NO es un entregable: vive en la otra
                    pestaña. Sin este aviso, el cliente veía "0 versiones" y
                    creía que su asesor no había publicado nada. */}
                {expediente.avances_visibles > 0 ? (
                  <>
                    <p className="mt-2 font-medium">
                      No hay entregas formales, pero tu asesor publicó{" "}
                      {expediente.avances_visibles} avance(s).
                    </p>
                    <p className="text-xs text-slate-400">
                      Los encuentras en la pestaña «Avances de mi Tesis».
                    </p>
                    <button
                      type="button"
                      onClick={() => setPestanaActiva("tesis")}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#0F265C] px-3.5 py-2 text-xs font-bold text-white transition-all hover:brightness-110 active:scale-95"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#D4AF37]" />
                      Ver mis avances
                    </button>
                  </>
                ) : (
                  <>
                    <p className="mt-2 font-medium">Aún no hay entregas formales registradas.</p>
                    <p className="text-xs text-slate-400">
                      Puedes guardar versiones directamente desde la pestaña "Documento de Trabajo (Word)".
                    </p>
                  </>
                )}
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {expediente.versiones_publicadas.map((version) => (
                  <li
                    key={version.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all hover:border-[#D4AF37]/50 hover:shadow-sm"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900">
                        {version.capitulo_o_hito}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Versión {version.numero_version}
                        {version.fecha_entrega_real &&
                          ` · Entregado el ${new Date(version.fecha_entrega_real).toLocaleDateString("es-PE")}`}
                      </p>
                    </div>
                    <a
                      href={version.archivo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F265C] to-[#1E3A8A] px-4 py-2 text-xs font-bold text-white shadow-xs transition-all hover:shadow-md hover:brightness-110 active:scale-95"
                    >
                      <Download className="h-3.5 w-3.5 text-[#D4AF37]" />
                      Descargar Documento
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>

          {/* --- SERVICIOS ADICIONALES --- */}
          {expediente.servicios_plus && (
            <Tarjeta className="p-6 shadow-md transition-all hover:border-[#D4AF37]/40 hover:shadow-lg">
              <h3 className="font-display text-[15px] font-bold text-[#0F265C]">
                Servicios adicionales de tu plan
              </h3>
              <ul className="mt-3.5 flex flex-wrap gap-2.5">
                {expediente.servicios_plus.psicologia && (
                  <EtiquetaServicio>Acompañamiento psicológico y control de ansiedad</EtiquetaServicio>
                )}
                {expediente.servicios_plus.diapositivas && (
                  <EtiquetaServicio>Diseño profesional de diapositivas para sustentación</EtiquetaServicio>
                )}
                {expediente.servicios_plus.simulaciones_jurado > 0 && (
                  <EtiquetaServicio>
                    {expediente.servicios_plus.simulaciones_jurado} Simulación(es) con jurado evaluador
                  </EtiquetaServicio>
                )}
              </ul>
            </Tarjeta>
          )}
        </div>
      )}

      {/* --- REPORTE OFICIAL DE ESTADO (FORMATO EJECUTIVO A4 PARA IMPRIMIR O GUARDAR PDF) --- */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #reporte-oficial-imprimible,
          #reporte-oficial-imprimible * {
            visibility: visible !important;
          }
          #reporte-oficial-imprimible {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            display: block !important;
            background: white !important;
            color: #0f172a !important;
            padding: 1.5cm 1.8cm !important;
          }
        }
      `}</style>

      <div id="reporte-oficial-imprimible" className="hidden print:block">
        {/* Membrete institucional */}
        <div className="flex items-center justify-between pb-4 border-b-2 border-[#0F265C]">
          <div className="flex items-center gap-3">
            <Marca classNameImagen="h-10 w-10" classNameTexto="text-lg font-bold text-[#0F265C]" />
            <div>
              <p className="text-[13px] font-black tracking-wider text-[#0F265C] uppercase">
                CEA GROUP &middot; Centro de Especialización Académica
              </p>
              <p className="text-[10px] text-slate-500">
                Sistema Integral de Asesoría de Tesis y Gestión de Proyectos Universitarios
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-block rounded-md bg-[#0F265C] px-2.5 py-1 text-[11px] font-bold text-white">
              Expediente: {expediente.codigo_expediente}
            </span>
            <p className="mt-1 text-[9.5px] text-slate-500">
              Emitido el: {new Date().toLocaleDateString("es-PE", { day: "2-digit", month: "long", year: "numeric" })}
            </p>
          </div>
        </div>

        <div className="text-center my-6">
          <h2 className="text-lg font-black tracking-tight text-[#0F265C] uppercase">
            Constancia Oficial de Estado y Avance Académico
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Documento informativo emitido a través del Portal Oficial del Estudiante
          </p>
        </div>

        {/* Datos Generales */}
        <div className="grid grid-cols-2 gap-4 my-5 text-xs">
          <div className="rounded-lg border border-slate-200 p-3 bg-slate-50/50">
            <p className="font-bold text-[#0F265C] border-b border-slate-200 pb-1 mb-2 uppercase text-[10.5px]">
              1. Datos del Tesista
            </p>
            <p className="text-slate-700"><strong>Tesista / Alumno:</strong> {expediente.cliente_nombre || expediente.nombre_completo || "Tesista"}</p>
            <p className="text-slate-700 mt-1"><strong>Universidad:</strong> {expediente.universidad || "No especificada"}</p>
            <p className="text-slate-700 mt-1"><strong>Carrera / Programa:</strong> {expediente.carrera || "No especificada"}</p>
            <p className="text-slate-700 mt-1"><strong>Grado Requerido:</strong> {expediente.grado_requerido ? ETIQUETAS_GRADO[expediente.grado_requerido] : "Título Profesional"}</p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3 bg-slate-50/50">
            <p className="font-bold text-[#0F265C] border-b border-slate-200 pb-1 mb-2 uppercase text-[10.5px]">
              2. Asesor Académico Asignado
            </p>
            {expediente.asesor ? (
              <>
                <p className="text-slate-700"><strong>Asesor Responsable:</strong> {expediente.asesor.nombre_completo}</p>
                <p className="text-slate-700 mt-1"><strong>Especialidad:</strong> {expediente.asesor.especialidad_carrera}</p>
                <p className="text-slate-700 mt-1"><strong>Disponibilidad:</strong> {expediente.asesor.horario_disponibilidad || "Horario regular"}</p>
                <p className="text-slate-700 mt-1"><strong>Estado:</strong> Asesor Activo Asignado</p>
              </>
            ) : (
              <p className="text-slate-500 italic">En proceso de asignación por Coordinación Académica.</p>
            )}
          </div>
        </div>

        {/* Datos del Proyecto y Avance */}
        <div className="rounded-lg border border-slate-200 p-4 my-5 bg-white text-xs">
          <p className="font-bold text-[#0F265C] border-b border-slate-200 pb-1 mb-2 uppercase text-[10.5px]">
            3. Proyecto de Investigación y Avance Acumulado
          </p>
          <p className="text-slate-800 text-[13px] font-bold">
            {expediente.titulo_tesis || expediente.tema_tesis || "Proyecto de Tesis"}
          </p>
          <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-slate-100">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Porcentaje de Avance</p>
              <p className="text-base font-black text-[#0F265C]">{expediente.porcentaje_avance || 0}%</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Estado del Proyecto</p>
              <p className="text-sm font-bold text-slate-800">{expediente.estado_etiqueta || "En Desarrollo"}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Fecha Límite Pactada</p>
              <p className="text-sm font-bold text-slate-800">{fechaLimite || "En coordinación"}</p>
            </div>
          </div>
        </div>

        {/* Tabla de Hitos Académicos */}
        <div className="my-5 text-xs">
          <p className="font-bold text-[#0F265C] mb-2 uppercase text-[10.5px]">
            4. Cuadro de Hitos y Etapas Académicas
          </p>
          <table className="w-full border-collapse border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-[#0F265C]">
                <th className="border border-slate-200 p-2 text-left">Etapa</th>
                <th className="border border-slate-200 p-2 text-left">Hito Académico</th>
                <th className="border border-slate-200 p-2 text-center">Umbral Requerido</th>
                <th className="border border-slate-200 p-2 text-center">Estado Oficial</th>
              </tr>
            </thead>
            <tbody>
              {HITOS_TESIS.map((hito) => {
                const avance = expediente.porcentaje_avance || 0;
                const completado = avance >= hito.umbral;
                const enCurso = !completado && (avance >= (hito.umbral - 25));

                return (
                  <tr key={hito.etapa} className="border-b border-slate-200">
                    <td className="border border-slate-200 p-2 font-bold text-center w-14">
                      {hito.etapa}
                    </td>
                    <td className="border border-slate-200 p-2 font-medium">
                      {hito.titulo}
                    </td>
                    <td className="border border-slate-200 p-2 text-center">
                      {hito.umbral}%
                    </td>
                    <td className="border border-slate-200 p-2 text-center font-bold">
                      {completado ? (
                        <span className="text-emerald-700">COMPLETADO</span>
                      ) : enCurso ? (
                        <span className="text-amber-700">EN DESARROLLO</span>
                      ) : (
                        <span className="text-slate-400">PENDIENTE</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pie con sellos y verificación */}
        <div className="mt-12 pt-6 border-t border-slate-300 flex items-center justify-between text-[10px] text-slate-500">
          <div>
            <p className="font-bold text-slate-700">GRUPO CEA - Coordinación Académica</p>
            <p>Portal del Estudiante &middot; Verificación de integridad en línea</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[9px]">DOC-REF: {expediente.codigo_expediente}-{Date.now().toString().slice(-6)}</p>
            <p>Constancia generada automáticamente desde plataforma segura</p>
          </div>
        </div>
      </div>
    </div>
  );
}
