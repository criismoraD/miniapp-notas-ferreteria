import { cn } from "@/lib/utilidades";

/** Tarjeta de contenido reutilizable del portal. */
export function Tarjeta({ className, children, ...props }) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-card shadow-[0_18px_40px_-24px_rgba(0,59,122,0.35)]",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}
