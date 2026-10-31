import { cn } from "@/lib/utilidades";

const variantes = {
  principal:
    "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
  contorno: "border border-border bg-card text-foreground hover:bg-secondary shadow-sm",
  fantasma: "text-foreground hover:bg-secondary",
  peligro: "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm",
};

/** Boton base del portal. Acepta `variante` en lugar de `variant`. */
export function Boton({
  className,
  variante = "principal",
  type = "button",
  deshabilitado,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={deshabilitado}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5",
        "text-sm font-semibold leading-none",
        "transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:opacity-50",
        variantes[variante] ?? variantes.principal,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
