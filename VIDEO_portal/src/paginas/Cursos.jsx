import { useEffect, useState, useCallback } from "react";
import { listarMisCursos, verificarAccesoCursos } from "../servicios/servicioCursosPortal";
import clientePortal from "../servicios/servicioAutenticacionPortal";

const extraer = (e) => e?.response?.data?.detail || e?.message || "Error";

async function obtenerEstructura(cursoId) {
  const { data } = await clientePortal.get(`/api/portal/cursos/${cursoId}/estructura`);
  return data;
}
async function marcarCompletada(leccionId) {
  const { data } = await clientePortal.post(`/api/portal/cursos/lecciones/${leccionId}/completar`);
  return data;
}
async function responderQuiz(preguntaId, respuesta) {
  const { data } = await clientePortal.post(`/api/portal/cursos/quiz/${preguntaId}/responder`, { respuesta });
  return data;
}

function youtubeEmbed(url) {
  if (!url) return null;
  let id = null;
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) id = u.pathname.slice(1);
    else if (u.searchParams.get("v")) id = u.searchParams.get("v");
    else if (u.pathname.includes("/embed/")) id = u.pathname.split("/embed/")[1];
  } catch {
    return null;
  }
  if (!id) return null;
  return `https://www.youtube.com/embed/${id}`;
}

export default function Cursos() {
  const [acceso, setAcceso] = useState(null);
  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [cursoActivo, setCursoActivo] = useState(null);
  const [estructura, setEstructura] = useState(null);
  const [leccionActiva, setLeccionActiva] = useState(null);
  const [cargandoEstructura, setCargandoEstructura] = useState(false);
  const [respuestas, setRespuestas] = useState({});
  const [feedback, setFeedback] = useState({});

  useEffect(() => {
    let cancelado = false;
    (async () => {
      try {
        const { tiene_acceso } = await verificarAccesoCursos();
        if (cancelado) return;
        setAcceso(tiene_acceso);
        if (tiene_acceso) {
          const lista = await listarMisCursos();
          if (!cancelado) setCursos(lista);
        }
      } catch (e) {
        if (!cancelado) setError(extraer(e));
      } finally {
        if (!cancelado) setCargando(false);
      }
    })();
    return () => { cancelado = true; };
  }, []);

  const abrirCurso = useCallback(async (curso) => {
    setCursoActivo(curso);
    setCargandoEstructura(true);
    setEstructura(null);
    setLeccionActiva(null);
    setRespuestas({});
    setFeedback({});
    try {
      const data = await obtenerEstructura(curso.id);
      setEstructura(data);
      setLeccionActiva(data.siguiente_leccion_id);
    } catch (e) {
      setError(extraer(e));
    } finally {
      setCargandoEstructura(false);
    }
  }, []);

  const recargarEstructura = useCallback(async () => {
    if (!cursoActivo) return;
    const data = await obtenerEstructura(cursoActivo.id);
    setEstructura(data);
  }, [cursoActivo]);

  const handleCompletar = async (leccionId) => {
    try {
      await marcarCompletada(leccionId);
      await recargarEstructura();
    } catch (e) {
      setError(extraer(e));
    }
  };

  const handleResponder = async (preguntaId, respuesta) => {
    try {
      const res = await responderQuiz(preguntaId, respuesta);
      setRespuestas((prev) => ({ ...prev, [preguntaId]: respuesta }));
      setFeedback((prev) => ({ ...prev, [preguntaId]: res }));
    } catch (e) {
      setError(extraer(e));
    }
  };

  if (cargando) {
    return <div className="flex min-h-[40vh] items-center justify-center"><p className="text-slate-500">Cargando Cursos…</p></div>;
  }
  if (error) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">{error}</div>;
  }
  if (!acceso) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-3xl">🎓</div>
        <h2 className="mb-2 text-2xl font-bold text-slate-900">Cursos no habilitados</h2>
        <p className="mb-4 text-slate-600">Tu cuenta aún no tiene acceso a la sección de Cursos. Comunícate con el equipo comercial de Grupo CEA para habilitarlo.</p>
      </div>
    );
  }

  // Vista de detalle de un curso
  if (cursoActivo && estructura) {
    const leccion = estructura.modulos.flatMap((m) => m.lecciones).find((l) => l.id === leccionActiva);
    const embed = leccion ? youtubeEmbed(leccion.youtube_url) : null;
    return (
      <div className="space-y-4">
        <button onClick={() => { setCursoActivo(null); setEstructura(null); }} className="text-sm font-semibold text-indigo-600 hover:underline">← Volver al catálogo</button>
        <header className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-900">{cursoActivo.nombre}</h1>
          <div className="flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${estructura.progreso.porcentaje}%` }} />
            </div>
            <span className="text-sm font-semibold text-slate-600">{estructura.progreso.porcentaje}% ({estructura.progreso.completadas}/{estructura.progreso.total})</span>
          </div>
          {estructura.fecha_vencimiento && (
            <p className="text-xs text-slate-500">Acceso válido hasta: {new Date(estructura.fecha_vencimiento).toLocaleDateString()}</p>
          )}
        </header>

        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          {/* Sidebar de módulos/lecciones */}
          <aside className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm max-h-[70vh] overflow-y-auto">
            {estructura.modulos.map((m) => (
              <div key={m.id} className="mb-3">
                <p className="px-2 py-1 text-xs font-bold uppercase tracking-wider text-slate-500">{m.titulo}</p>
                <ul className="space-y-1">
                  {m.lecciones.map((l) => (
                    <li key={l.id}>
                      <button
                        onClick={() => setLeccionActiva(l.id)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition ${leccionActiva === l.id ? "bg-indigo-50 text-indigo-700 font-semibold" : "text-slate-700 hover:bg-slate-50"}`}
                      >
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs ${l.completada ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"}`}>
                          {l.completada ? "✓" : "○"}
                        </span>
                        <span className="truncate">{l.titulo}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {estructura.modulos.length === 0 && <p className="text-sm text-slate-400">Sin módulos aún.</p>}
          </aside>

          {/* Contenido de la lección */}
          <main className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            {!leccion ? (
              <p className="text-slate-500">Selecciona una lección.</p>
            ) : (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-slate-900">{leccion.titulo}</h2>
                {leccion.descripcion && <p className="text-slate-600">{leccion.descripcion}</p>}
                {embed && (
                  <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                    <iframe
                      title={leccion.titulo}
                      src={embed}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
                {leccion.contenido && (
                  <div className="prose max-w-none text-slate-700 whitespace-pre-wrap">{leccion.contenido}</div>
                )}
                {leccion.recurso_url && (
                  <a href={leccion.recurso_url} target="_blank" rel="noopener noreferrer" className="inline-block rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-slate-200">📎 Recurso adicional</a>
                )}

                {/* Quiz */}
                {leccion.quiz && leccion.quiz.length > 0 && (
                  <div className="space-y-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                    <h3 className="font-bold text-indigo-900">Cuestionario</h3>
                    {leccion.quiz.map((q) => (
                      <div key={q.id} className="space-y-2 rounded-lg bg-white p-3">
                        <p className="font-medium text-slate-800">{q.pregunta}</p>
                        <div className="space-y-1">
                          {q.opciones.map((op) => (
                            <button
                              key={op.id}
                              onClick={() => handleResponder(q.id, op.id)}
                              className={`block w-full rounded-lg border px-3 py-2 text-left text-sm transition ${respuestas[q.id] === op.id ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:bg-slate-50"}`}
                            >
                              {op.text}
                            </button>
                          ))}
                        </div>
                        {feedback[q.id] && (
                          <p className={`text-sm font-semibold ${feedback[q.id].correcta ? "text-emerald-600" : "text-red-600"}`}>
                            {feedback[q.id].correcta ? "✓ Correcto" : `✗ Incorrecto. Respuesta correcta: ${feedback[q.id].respuesta_correcta}`}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  {!leccion.completada ? (
                    <button onClick={() => handleCompletar(leccion.id)} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Marcar como completada ✓</button>
                  ) : (
                    <span className="text-sm font-semibold text-emerald-600">✓ Lección completada</span>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }

  // Vista de catálogo
  if (cargandoEstructura) {
    return <div className="flex min-h-[40vh] items-center justify-center"><p className="text-slate-500">Cargando curso…</p></div>;
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">🎓 Cursos y Diplomados</h1>
        <p className="text-slate-600">Aprende a tu ritmo con lecciones organizadas por módulos, videos y evaluaciones.</p>
      </header>
      {cursos.length === 0 ? (
        <p className="text-slate-500">No hay cursos disponibles por el momento.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {cursos.map((c) => (
            <button
              key={c.id}
              onClick={() => abrirCurso(c)}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="aspect-video w-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-4xl">🎓</div>
              <div className="space-y-2 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-slate-900">{c.nombre}</h3>
                  {c.codigo && <span className="shrink-0 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">{c.codigo}</span>}
                </div>
                {c.descripcion && <p className="text-sm text-slate-600 line-clamp-2">{c.descripcion}</p>}
                <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                  {c.modalidad && <span className="rounded-full bg-slate-100 px-2 py-1">{c.modalidad}</span>}
                  {c.duracion_horas && <span className="rounded-full bg-slate-100 px-2 py-1">{c.duracion_horas} h</span>}
                  {c.universidad_convenio && <span className="rounded-full bg-slate-100 px-2 py-1">{c.universidad_convenio}</span>}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}