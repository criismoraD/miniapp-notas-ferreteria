import { LayoutGrid, List, PanelTop } from "lucide-react";

export const VISTAS = [
  { id: "iconos", etiqueta: "Iconos medianos", Icono: LayoutGrid },
  { id: "lista", etiqueta: "Lista", Icono: List },
  { id: "detalles", etiqueta: "Detalles", Icono: PanelTop },
];

export default function SelectorVista({ valor, onChange }) {
  return (
    <div
      role="group"
      aria-label="Modo de visualización"
      className="flex items-center gap-0.5 rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
    >
      {VISTAS.map(({ id, etiqueta, Icono }) => {
        const activa = valor === id;
        return (
          <button
            key={id}
            type="button"
            title={etiqueta}
            aria-pressed={activa}
            onClick={() => onChange(id)}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold transition ${
              activa
                ? "bg-[#003B7A] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Icono className="h-4 w-4" />
            <span className="hidden sm:inline">{etiqueta}</span>
          </button>
        );
      })}
    </div>
  );
}
