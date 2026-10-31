import { cn } from "@/lib/utilidades";

export function Etiqueta({ className, htmlFor, children, ...props }) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("block text-sm font-medium text-foreground", className)}
      {...props}
    >
      {children}
    </label>
  );
}
