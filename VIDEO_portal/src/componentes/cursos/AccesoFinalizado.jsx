import { CalendarX2, ShieldAlert } from "lucide-react";

function fechaLegible(iso) {
  if (!iso) return null;
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return null;
  return fecha.toLocaleDateString("es-PE", { day: "2-digit", month: "long", year: "numeric" });
}

export default function AccesoFinalizado({ mensaje, fechaVencimiento }) {
  const vencimiento = fechaLegible(fechaVencimiento);
  return (
    <div className="overflow-hidden rounded-2xl border border-[#8A3324]/25 bg-white shadow-sm">
      <div className="flex items-start gap-4 p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#8A3324]/10">
          <ShieldAlert className="h-6 w-6 text-[#8A3324]" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[17px] font-extrabold text-slate-900">
            Acceso educativo finalizado
          </h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">
            {mensaje ||
              "El servicio contratado con Grupo CEA ya no está vigente, por lo que el contenido de los cursos permanece cerrado."}
          </p>
          {vencimiento ? (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-[12px] font-semibold text-slate-600">
              <CalendarX2 className="h-3.5 w-3.5" />
              Servicio finalizado el {vencimiento}
            </p>
          ) : null}
          <p className="mt-3 text-[12.5px] text-slate-500">
            El catálogo sigue visible para que conozcas la oferta formativa. Para reactivar los
            cursos y diplomados, escribe al equipo de servicio al cliente de Grupo CEA desde la
            sección de Mensajes o desde Mi Expediente.
          </p>
        </div>
      </div>
      <div className="h-1 w-full bg-gradient-to-r from-[#8A3324]/60 via-[#D4AF37]/60 to-[#003B7A]/60" />
    </div>
  );
}
