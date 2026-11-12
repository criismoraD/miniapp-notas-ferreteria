/**
 * Módulo de Mensajes del PORTAL DEL ASESOR.
 *
 * Antes el chat vivía dentro de la ficha de cada proyecto, así que el asesor
 * tenía que entrar proyecto por proyecto para ver quién le había escrito. Aquí
 * los clientes aparecen en una lista (como un WhatsApp): se ve el último
 * mensaje, la fecha y cuántos quedan sin leer, y al elegir uno se abre el hilo
 * a la derecha.
 *
 * El aislamiento no se resuelve en esta pantalla: cada endpoint del backend
 * valida que el proyecto sea de la cartera del asesor autenticado.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, Loader2, MessageCircle, Search } from "lucide-react";
import ChatAsesor from "@/componentes/comunes/ChatAsesor";
import {
  listarConversacionesDeMiCartera,
  obtenerProyectoDeMiCartera,
} from "@/servicios/servicioAsesorPortal";
import { useAutenticacionPortal } from "@/contexto/ContextoAutenticacionPortal";

function formatearFechaCorta(valor) {
  if (!valor) return "";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "";
  const hoy = new Date();
  const mismoDia =
    fecha.getDate() === hoy.getDate() &&
    fecha.getMonth() === hoy.getMonth() &&
    fecha.getFullYear() === hoy.getFullYear();
  if (mismoDia) {
    return fecha.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
  }
  return fecha.toLocaleDateString("es-PE", { day: "2-digit", month: "short" });
}

function FilaDeCliente({ conversacion, activa, alElegir }) {
  const inicial = (conversacion.cliente_nombre || "?").charAt(0).toUpperCase();
  const sinLeer = conversacion.mensajes_no_leidos > 0;

  return (
    <button
      type="button"
      onClick={() => alElegir(conversacion)}
      className={`flex w-full items-start gap-3 border-b border-slate-100 px-3 py-3 text-left transition-colors ${
        activa ? "bg-blue-50/70" : "bg-white hover:bg-slate-50"
      }`}
    >
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F265C] font-display text-sm font-black text-[#F3E5AB]">
        {inicial}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[13px] font-bold text-slate-900">
            {conversacion.cliente_nombre}
          </span>
          <span className="shrink-0 text-[10px] text-slate-400">
            {formatearFechaCorta(conversacion.ultimo_mensaje_fecha)}
          </span>
        </span>
        <span className="mt-0.5 flex items-center gap-1.5">
          <span
            className={`min-w-0 flex-1 truncate text-[11.5px] ${
              sinLeer ? "font-semibold text-slate-700" : "text-slate-500"
            }`}
          >
            {conversacion.ultimo_mensaje
              ? `${conversacion.ultimo_mensaje_es_mio ? "Tú: " : ""}${conversacion.ultimo_mensaje}`
              : "Sin mensajes todavía"}
          </span>
          {sinLeer && (
            <span className="shrink-0 rounded-full bg-[#D4AF37] px-1.5 py-0.5 text-[9.5px] font-black text-[#071b33]">
              {conversacion.mensajes_no_leidos}
            </span>
          )}
        </span>
        <span className="mt-0.5 block truncate text-[10px] text-slate-400">
          {conversacion.codigo_expediente}
        </span>
      </span>
    </button>
  );
}

export default function MensajesAsesor() {
  const { usuario } = useAutenticacionPortal();
  const [parametros, setParametros] = useSearchParams();
  const [conversaciones, setConversaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [proyectoId, setProyectoId] = useState(parametros.get("proyecto") || null);
  const [proyecto, setProyecto] = useState(null);

  const cargarConversaciones = useCallback(async () => {
    try {
      setError(null);
      const datos = await listarConversacionesDeMiCartera();
      setConversaciones(datos);
      return datos;
    } catch (errorDeCarga) {
      setError(errorDeCarga.message);
      return [];
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    cargarConversaciones().then((datos) => {
      // Sin selección previa, se abre el hilo más reciente.
      if (vigente && !proyectoId && datos.length) {
        setProyectoId(datos[0].proyecto_id);
      }
    });
    return () => {
      vigente = false;
    };
  }, [cargarConversaciones, proyectoId]);

  useEffect(() => {
    if (!proyectoId) {
      setProyecto(null);
      return undefined;
    }
    let vigente = true;
    obtenerProyectoDeMiCartera(proyectoId)
      .then((datos) => {
        if (vigente) setProyecto(datos);
      })
      .catch(() => {
        if (vigente) setProyecto(null);
      });
    return () => {
      vigente = false;
    };
  }, [proyectoId]);

  const elegir = (conversacion) => {
    setProyectoId(conversacion.proyecto_id);
    setParametros({ proyecto: conversacion.proyecto_id }, { replace: true });
    // Abrir el hilo marca los mensajes como leídos en el backend: al volver a
    // pedir la lista, el contador ya viene actualizado.
    window.setTimeout(() => cargarConversaciones(), 1200);
  };

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return conversaciones;
    return conversaciones.filter((conversacion) =>
      [conversacion.cliente_nombre, conversacion.codigo_expediente, conversacion.titulo_tesis]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(texto)),
    );
  }, [conversaciones, busqueda]);

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-sm text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin text-[#0F265C]" />
        <span className="font-semibold text-slate-700">Cargando tus conversaciones...</span>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <header className="mb-2 shrink-0">
        <h1 className="flex items-center gap-2.5 font-display text-xl font-bold text-[#0F265C]">
          <MessageCircle className="h-5 w-5 text-[#D4AF37]" />
          Mensajes
        </h1>
        <p className="mt-0.5 text-[12px] text-slate-500">
          Conversaciones con los tesistas de tu cartera. Elige un cliente de la lista.
        </p>
      </header>

      {error && (
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex min-h-0 flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
        {/* Lista de clientes */}
        <aside className="flex w-[290px] shrink-0 flex-col border-r border-slate-200">
          <div className="border-b border-slate-200 p-2.5">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <input
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
                placeholder="Buscar cliente o expediente"
                className="min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {filtradas.length === 0 ? (
              <p className="px-4 py-6 text-center text-[12px] text-slate-400">
                {conversaciones.length === 0
                  ? "Todavía no tienes clientes asignados."
                  : "Ningún cliente coincide con la búsqueda."}
              </p>
            ) : (
              filtradas.map((conversacion) => (
                <FilaDeCliente
                  key={conversacion.proyecto_id}
                  conversacion={conversacion}
                  activa={conversacion.proyecto_id === proyectoId}
                  alElegir={elegir}
                />
              ))
            )}
          </div>
        </aside>

        {/* Hilo del cliente elegido */}
        <section className="flex min-w-0 flex-1 flex-col">
          {proyectoId ? (
            <>
              <div className="flex items-center gap-3 border-b border-slate-200/80 bg-white px-4 py-2.5 sm:px-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F265C] font-display text-sm font-black text-[#F3E5AB] shadow-xs">
                  {(proyecto?.cliente_nombre || "?").charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold text-slate-900 leading-tight">
                    {proyecto?.cliente_nombre || "Cliente"}
                  </p>
                  <p
                    className="mt-0.5 truncate text-[11px] text-slate-500 cursor-default"
                    title={proyecto?.titulo_tesis ? `Tema de tesis: ${proyecto.titulo_tesis}` : undefined}
                  >
                    Expediente: <span className="font-semibold text-slate-700">{proyecto?.codigo_expediente || "Sin código"}</span>
                  </p>
                </div>
              </div>
              <div className="flex min-h-0 flex-1 flex-col">
                <ChatAsesor miId={usuario?.id} proyectoId={proyectoId} />
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
              <MessageCircle className="h-10 w-10 text-slate-300" />
              <p className="text-[13px] font-semibold text-slate-600">
                Elige un cliente de la lista
              </p>
              <p className="text-[12px] text-slate-400">
                Aquí verás el hilo completo, con adjuntos y búsqueda.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
