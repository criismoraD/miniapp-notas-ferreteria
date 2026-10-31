import { cn } from "@/lib/utilidades";

/**
 * Campo de formulario con icono a la izquierda (Lucide).
 * La iconografia es 100% vectorial: la marca prohibe emojis en la interfaz.
 */
export function CampoConIcono({ className, icon: Icono, ...props }) {
  return (
    <div className="relative">
      {Icono && (
        <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted-foreground">
          <Icono className="h-[17px] w-[17px]" />
        </span>
      )}
      <input
        className={cn(
          "w-full rounded-lg border border-input bg-card px-4 py-3 text-[15px] text-foreground",
          "placeholder:text-muted-foreground",
          "transition-colors duration-150",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent",
          "disabled:cursor-not-allowed disabled:opacity-50",
          Icono && "pl-10",
          className,
        )}
        {...props}
      />
    </div>
  );
}
