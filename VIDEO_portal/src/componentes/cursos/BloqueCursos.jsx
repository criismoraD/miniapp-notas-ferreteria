import TarjetaCurso from "./TarjetaCurso";

const REJILLA = {
  iconos: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
  lista: "flex flex-col gap-1.5",
  detalles: "grid gap-4 lg:grid-cols-2",
};

export default function BloqueCursos({ titulo, subtitulo, cursos, vista, bloqueado, onAbrir, children }) {
  if (!cursos.length && !children) return null;
  return (
    <section className="space-y-3">
      <header className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-2">
        <div>
          <h2 className="font-display text-[17px] font-extrabold tracking-tight text-slate-900">{titulo}</h2>
          {subtitulo ? <p className="text-[12.5px] text-slate-500">{subtitulo}</p> : null}
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11.5px] font-bold text-slate-500">
          {cursos.length} {cursos.length === 1 ? "curso" : "cursos"}
        </span>
      </header>
      {children}
      {cursos.length ? (
        <div className={REJILLA[vista] || REJILLA.iconos}>
          {cursos.map((curso) => (
            <TarjetaCurso
              key={curso.id}
              curso={curso}
              vista={vista}
              bloqueado={bloqueado}
              onAbrir={onAbrir}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
