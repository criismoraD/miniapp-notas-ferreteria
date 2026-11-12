import { Cloud, CloudOff, Image as IconoImagen, Loader2, Minus, Plus } from "lucide-react";

/** Barra inferior con los datos que el asesor mira mientras escribe. */
export function BarraEstadoTesis({
  palabras,
  capitulos,
  zoom,
  alCambiarZoom,
  estadoGuardado,
  ultimaVezGuardado,
  imagenesPendientes = 0,
}) {
  const estado = {
    guardando: { Icono: Loader2, texto: "Guardando…", clase: "text-amber-300", girar: true },
    guardado: { Icono: Cloud, texto: "Guardado", clase: "text-emerald-300", girar: false },
    error: { Icono: CloudOff, texto: "Sin conexión · copia local activa", clase: "text-rose-300", girar: false },
  }[estadoGuardado] || { Icono: Cloud, texto: "Listo", clase: "text-slate-300", girar: false };

  return (
    <footer className="flex h-8 shrink-0 items-center gap-4 border-t border-white/10 bg-[#0b2444] px-3 text-[11px] text-slate-300">
      <span>{palabras.toLocaleString("es-PE")} palabras</span>
      <span className="hidden sm:inline">{capitulos} capítulo(s)</span>
      <span className="hidden md:inline">
        Página estimada {Math.max(1, Math.ceil(palabras / 350))}
      </span>

      <div className="ml-auto flex items-center gap-3">
        {/* Aviso honesto: estas imágenes todavía viven en la laptop del asesor
            y viajan al servidor en el próximo guardado. */}
        {imagenesPendientes > 0 && (
          <span
            className="inline-flex items-center gap-1.5 text-[10px] text-sky-300"
            title="Estas imágenes están solo en tu equipo y se enviarán al guardar el documento."
          >
            <IconoImagen className="h-3.5 w-3.5" />
            {imagenesPendientes === 1
              ? "1 imagen sin enviar"
              : `${imagenesPendientes} imágenes sin enviar`}
          </span>
        )}
        {ultimaVezGuardado && (
          <span className="hidden text-[10px] text-slate-400 sm:inline">
            {ultimaVezGuardado}
          </span>
        )}
        <span className={`inline-flex items-center gap-1.5 ${estado.clase}`}>
          <estado.Icono className={`h-3.5 w-3.5 ${estado.girar ? "animate-spin" : ""}`} />
          {estado.texto}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => alCambiarZoom(-10)}
            className="grid h-5 w-5 place-items-center rounded border border-white/20 hover:bg-white/10"
            title="Alejar"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-11 text-center text-[10.5px]">{zoom} %</span>
          <button
            type="button"
            onClick={() => alCambiarZoom(10)}
            className="grid h-5 w-5 place-items-center rounded border border-white/20 hover:bg-white/10"
            title="Acercar"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      </div>
    </footer>
  );
}
