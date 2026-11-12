import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { GraduationCap, Loader2, SearchX } from "lucide-react";
import AccesoFinalizado from "@/componentes/cursos/AccesoFinalizado";
import BloqueCursos from "@/componentes/cursos/BloqueCursos";
import BuscadorCursos from "@/componentes/cursos/BuscadorCursos";
import ContenidoCurso from "@/componentes/cursos/ContenidoCurso";
import SelectorVista, { VISTAS } from "@/componentes/cursos/SelectorVista";
import { obtenerCatalogoCursos, obtenerEstructuraCurso } from "@/servicios/servicioCursosPortal";

const CLAVE_VISTA = "cea.portal.cursos.vista";
const VISTAS_VALIDAS = new Set(VISTAS.map((v) => v.id));

function vistaInicial(parametro) {
  if (VISTAS_VALIDAS.has(parametro)) return parametro;
  const guardada = window.localStorage.getItem(CLAVE_VISTA);
  return VISTAS_VALIDAS.has(guardada) ? guardada : "iconos";
}

export default function Cursos() {
  const [parametros, setParametros] = useSearchParams();
  const cursoId = parametros.get("curso");
  const leccionActiva = parametros.get("leccion");

  const [consulta, setConsulta] = useState(parametros.get("q") || "");
  const [vista, setVista] = useState(() => vistaInicial(parametros.get("vista")));
  const [catalogo, setCatalogo] = useState(null);
  const [estructura, setEstructura] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [cargandoCurso, setCargandoCurso] = useState(false);
  const [error, setError] = useState("");
  const catalogoRef = useRef(null);

  const escribirParametros = useCallback(
    (cambios) => {
      setParametros((previos) => {
        const siguiente = new URLSearchParams(previos);
        Object.entries(cambios).forEach(([clave, valor]) => {
          if (valor === null || valor === undefined || valor === "") siguiente.delete(clave);
          else siguiente.set(clave, String(valor));
        });
        return siguiente;
      }, { replace: true });
    },
    [setParametros],
  );

  useEffect(() => {
    escribirParametros({ q: consulta.trim() || null });
    let cancelado = false;
    const primeraCarga = !catalogoRef.current;
    const temporizador = setTimeout(async () => {
      if (!primeraCarga) setCargando(true);
      try {
        const data = await obtenerCatalogoCursos(consulta.trim());
        if (cancelado) return;
        catalogoRef.current = data;
        setCatalogo(data);
        setError("");
      } catch (e) {
        if (!cancelado) setError(e.message);
      } finally {
        if (!cancelado) setCargando(false);
      }
    }, primeraCarga ? 0 : 340);
    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [consulta]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!cursoId) {
      setEstructura(null);
      return undefined;
    }
    let cancelado = false;
    (async () => {
      setCargandoCurso(true);
      try {
        const data = await obtenerEstructuraCurso(cursoId);
        if (cancelado) return;
        setEstructura(data);
        setError("");
        if (data.siguiente_leccion_id) {
          escribirParametros({ leccion: parametros.get("leccion") || data.siguiente_leccion_id });
        }
      } catch (e) {
        if (cancelado) return;
        setError(e.message);
        setEstructura(null);
        escribirParametros({ curso: null, leccion: null });
      } finally {
        if (!cancelado) setCargandoCurso(false);
      }
    })();
    return () => {
      cancelado = true;
    };
  }, [cursoId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    window.localStorage.setItem(CLAVE_VISTA, vista);
  }, [vista]);

  const bloqueado = Boolean(catalogo?.bloqueado);

  const abrirCurso = useCallback(
    (curso) => {
      if (bloqueado) return;
      escribirParametros({ curso: curso.id, leccion: null, vista });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [bloqueado, escribirParametros, vista],
  );

  const elegirLeccion = useCallback((id) => escribirParametros({ leccion: id }), [escribirParametros]);
  const volver = useCallback(() => escribirParametros({ curso: null, leccion: null }), [escribirParametros]);

  const generales = catalogo?.generales || [];
  const recomendados = catalogo?.recomendados || [];
  const resultados = catalogo?.resultados || [];
  const hayConsulta = Boolean(catalogo?.consulta);

  if (cursoId && cargandoCurso) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center gap-2.5 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-[#003B7A]" />
        <span className="text-[14px]">Abriendo el curso…</span>
      </div>
    );
  }

  if (cursoId && estructura) {
    return (
      <ContenidoCurso
        estructura={estructura}
        leccionActiva={leccionActiva || estructura.siguiente_leccion_id}
        onVolver={volver}
        onElegir={elegirLeccion}
      />
    );
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#003B7A] text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-[26px] font-extrabold leading-tight tracking-tight text-slate-900">
              Cursos y Diplomados
            </h1>
            <p className="text-[13px] text-slate-500">
              {catalogo?.total_cursos
                ? `${catalogo.total_cursos} cursos virtuales con videos y material de lectura, sin exámenes ni notas.`
                : "Cursos virtuales con videos y material de lectura."}
            </p>
          </div>
        </div>
        <SelectorVista valor={vista} onChange={setVista} />
      </header>

      {error ? (
        <div className="rounded-xl border border-[#8A3324]/25 bg-[#8A3324]/5 px-4 py-3 text-[13.5px] font-semibold text-[#8A3324]">
          {error}
        </div>
      ) : null}

      {bloqueado && catalogo ? (
        <AccesoFinalizado mensaje={catalogo.mensaje_bloqueo} fechaVencimiento={catalogo.fecha_vencimiento} />
      ) : null}

      <BuscadorCursos
        valor={consulta}
        onChange={setConsulta}
        carrera={catalogo?.carrera}
        carrerasCoincidentes={catalogo?.carreras_coincidentes}
      />

      {cargando && !catalogo ? (
        <div className="flex min-h-[30vh] items-center justify-center gap-2.5 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-[#003B7A]" />
          <span className="text-[14px]">Cargando el catálogo…</span>
        </div>
      ) : null}

      {catalogo ? (
        <div className="space-y-7">
          {hayConsulta ? (
            <BloqueCursos
              titulo="Resultados de tu búsqueda"
              subtitulo={`Coincidencias por nombre, categoría, área o carrera para “${catalogo.consulta}”.`}
              cursos={resultados}
              vista={vista}
              bloqueado={bloqueado}
              onAbrir={abrirCurso}
            >
              {!resultados.length ? (
                <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center">
                  <SearchX className="h-8 w-8 text-slate-300" />
                  <p className="font-display text-[14.5px] font-bold text-slate-700">Sin coincidencias</p>
                  <p className="max-w-md text-[13px] text-slate-500">
                    Prueba con el nombre completo de tu carrera, una abreviatura o el área
                    profesional. También puedes explorar los cursos generales.
                  </p>
                </div>
              ) : null}
            </BloqueCursos>
          ) : null}

          {!hayConsulta && recomendados.length ? (
            <BloqueCursos
              titulo="Recomendados para tu carrera"
              subtitulo={
                catalogo.carrera
                  ? `Selección según tu carrera: ${catalogo.carrera.nombre || catalogo.carrera.texto}.`
                  : "Selección según la carrera que registraste en tu expediente."
              }
              cursos={recomendados}
              vista={vista}
              bloqueado={bloqueado}
              onAbrir={abrirCurso}
            />
          ) : null}

          <BloqueCursos
            titulo={hayConsulta ? "Cursos generales" : "Cursos generales para todas las carreras"}
            subtitulo="Complementos válidos para cualquier carrera o línea de investigación."
            cursos={generales}
            vista={vista}
            bloqueado={bloqueado}
            onAbrir={abrirCurso}
          />
        </div>
      ) : null}
    </div>
  );
}
