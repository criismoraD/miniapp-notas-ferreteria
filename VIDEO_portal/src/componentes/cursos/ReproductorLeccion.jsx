import { KeyRound, Paperclip, PlayCircle } from "lucide-react";

function identificadorDeYoutube(url) {
  if (!url) return null;
  try {
    const enlace = new URL(url);
    if (enlace.hostname.includes("youtu.be")) return enlace.pathname.slice(1) || null;
    if (enlace.searchParams.get("v")) return enlace.searchParams.get("v");
    if (enlace.pathname.includes("/embed/")) return enlace.pathname.split("/embed/")[1];
    return null;
  } catch {
    return null;
  }
}

export default function ReproductorLeccion({ leccion }) {
  if (!leccion) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-8 text-center">
        <PlayCircle className="h-9 w-9 text-slate-300" />
        <p className="font-display text-[15px] font-bold text-slate-600">
          Elige una lección del temario
        </p>
        <p className="max-w-md text-[13px] text-slate-500">
          El curso se recorre módulo por módulo. Puedes abrir las lecciones en el orden que
          necesites: no hay exámenes, notas ni casillas que marcar.
        </p>
      </div>
    );
  }

  const identificador = identificadorDeYoutube(leccion.youtube_url);
  const parrafos = leccion.parrafos?.length
    ? leccion.parrafos
    : leccion.contenido
      ? [leccion.contenido]
      : [];
  const puntos = leccion.puntos_clave || [];

  return (
    <article className="space-y-5">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          <span className="rounded-full bg-[#003B7A]/8 px-2 py-0.5 text-[#003B7A]">
            {leccion.tipo === "video" ? "Lección en video" : "Lección de lectura"}
          </span>
          {leccion.duracion_minutos ? <span>{leccion.duracion_minutos} min</span> : null}
        </div>
        <h2 className="font-display text-xl font-extrabold leading-snug text-slate-900">
          {leccion.titulo}
        </h2>
        {leccion.descripcion ? (
          <p className="text-[13.5px] leading-relaxed text-slate-600">{leccion.descripcion}</p>
        ) : null}
      </header>

      {identificador ? (
        <figure className="space-y-2">
          <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm">
            <iframe
              title={leccion.video_titulo || leccion.titulo}
              src={`https://www.youtube.com/embed/${identificador}?rel=0`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <figcaption className="flex flex-wrap items-center gap-1.5 text-[12px] text-slate-500">
            <PlayCircle className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span className="font-semibold text-slate-700">{leccion.video_titulo || leccion.titulo}</span>
            {leccion.video_canal ? <span>· {leccion.video_canal}</span> : null}
          </figcaption>
        </figure>
      ) : null}

      {parrafos.length ? (
        <div className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-5">
          {parrafos.map((parrafo, indice) => (
            <p key={indice} className="text-[14px] leading-[1.75] text-slate-700">
              {parrafo}
            </p>
          ))}
        </div>
      ) : null}

      {puntos.length ? (
        <aside className="rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/7 p-5">
          <h3 className="flex items-center gap-2 font-display text-[13.5px] font-extrabold uppercase tracking-wide text-[#8A6A15]">
            <KeyRound className="h-4 w-4" />
            Lo que debes quedarte
          </h3>
          <ul className="mt-3 space-y-2">
            {puntos.map((punto, indice) => (
              <li key={indice} className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-700">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />
                {punto}
              </li>
            ))}
          </ul>
        </aside>
      ) : null}

      {leccion.recurso_url ? (
        <a
          href={leccion.recurso_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-[#003B7A] transition hover:border-[#003B7A]/40 hover:bg-slate-50"
        >
          <Paperclip className="h-4 w-4" />
          Material complementario
        </a>
      ) : null}
    </article>
  );
}
