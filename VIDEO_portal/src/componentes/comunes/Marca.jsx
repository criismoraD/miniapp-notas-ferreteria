import { cn } from "@/lib/utilidades";

/**
 * Logo oficial de GROUP CEA.
 *
 * Se referencia desde el sitio publico (gruposeaperu.com) para que el portal
 * use SIEMPRE la misma imagen que Marketing mantiene, sin duplicar el
 * archivo entre repositorios. Si el equipo de Marketing mueve la imagen,
 * basta cambiar LOGO_URL aqui.
 */
const URL_LOGO =
  "https://criismorad.github.io/sistema-gestion-cea-group/Resultados/WEB/img/isotipo.png";

export function Marca({ className, classNameImagen, mostrarTexto = true, classNameTexto }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <img
        src={URL_LOGO}
        alt="GROUP CEA"
        className={cn("h-9 w-9 object-contain", classNameImagen)}
        onError={(evento) => {
          // Si el logo remoto no carga (sin internet), se oculta la imagen y
          // el nombre de marca en texto sigue siendo visible.
          evento.currentTarget.style.display = "none";
        }}
      />
      {mostrarTexto && (
        <span className={cn("font-display font-bold text-primary tracking-tight", classNameTexto)}>
          GROUP <span className="text-[hsl(var(--brand-gold))]">CEA</span>
        </span>
      )}
    </div>
  );
}

export default Marca;
