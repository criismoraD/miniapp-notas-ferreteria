/**
 * Pagina de "Mensajes con mi asesor" (RF-03.3 del SRS).
 *
 * El chat tiene pantalla propia y no vive dentro de "Mi Expediente": es una
 * herramienta de trabajo con hilo largo, adjuntos y respuestas, y esconderla al
 * final de la ficha obligaba a hacer scroll para volver a usarla.
 *
 * El aislamiento no se aplica aqui: el backend nunca recibe el expediente desde
 * el navegador, lo deduce del token. Ocultar esta ruta en el menu es solo UX; la
 * seguridad real esta en cada endpoint de /api/portal/*.
 */

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MessageCircle, Lock, GraduationCap, Clock } from "lucide-react";
// ChatAsesor usa export default, de ahi el import sin llaves.
import ChatAsesor from "@/componentes/comunes/ChatAsesor";
import { obtenerMiExpediente } from "@/servicios/servicioExpedientePortal";
import { useAutenticacionPortal } from "@/contexto/ContextoAutenticacionPortal";

/** Datos del asesor en la cabecera del chat, si el expediente ya tiene uno. */
function CabeceraDelAsesor({ expediente }) {
  const asesor = expediente?.asesor;

  if (!asesor) {
    return (
      <div className="flex items-center gap-2.5 rounded-lg border border-border bg-secondary/40 px-4 py-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <GraduationCap className="h-[18px] w-[18px]" />
        </span>
        <p className="text-[12.5px] text-muted-foreground">
          Todavia no tienes un asesor asignado. En cuanto te lo asignemos, podras
          escribirle por aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--brand-gold))] font-display text-[15px] font-bold text-[#071b33]">
          {(asesor.nombre_completo || "A").charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[14px] font-bold text-foreground">
            {asesor.nombre_completo}
          </p>
          <p className="truncate text-[12px] text-muted-foreground">
            {asesor.especialidad_carrera}
          </p>
        </div>
      </div>
      {asesor.horario_disponibilidad && (
        <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          {asesor.horario_disponibilidad}
        </span>
      )}
    </div>
  );
}

export default function Mensajes() {
  const { usuario } = useAutenticacionPortal();
  const [searchParams] = useSearchParams();
  const consulta = searchParams.get("consulta") || "";
  const [expediente, setExpediente] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let vigente = true;
    obtenerMiExpediente()
      .then((datos) => {
        if (vigente) setExpediente(datos);
      })
      .catch((errorDeCarga) => {
        // El chat puede funcionar sin la ficha: el asesor se muestra si hay.
        if (vigente) setError(errorDeCarga.message);
      });
    return () => {
      vigente = false;
    };
  }, []);

  return (
    <div className="mx-auto flex h-full w-full max-w-4xl flex-col">
      <header className="mb-4">
        <h1 className="flex items-center gap-2.5 font-display text-xl font-bold text-foreground">
          <MessageCircle className="h-5 w-5 text-primary" />
          Mensajes con mi asesor
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <Lock className="h-3.5 w-3.5" />
          Esta conversacion queda guardada en tu expediente. Escribe aqui en vez
          de usar WhatsApp.
        </p>
      </header>

      {error && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-800">
          {error}
        </p>
      )}

      <CabeceraDelAsesor expediente={expediente} />

      {/* El chat crece para llenar el alto disponible: en una pagina dedicada el
          hilo tiene que aprovechar la pantalla, no quedar en un cuadro corto.
          min-h-0 (no un min-height fijo): en pantallas bajas la tarjeta se
          encoge y el hilo se desplaza, asi la caja de texto nunca queda fuera
          de la vista. */}
      <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_40px_-24px_rgba(0,59,122,0.35)]">
        <ChatAsesor
          miId={usuario?.id}
          sinAsesor={!expediente?.asesor}
          textoInicial={consulta}
        />
      </div>
    </div>
  );
}