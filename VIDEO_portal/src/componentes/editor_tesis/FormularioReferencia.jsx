import { useState } from "react";
import { Loader2, Plus, X } from "lucide-react";

/**
 * Formulario de alta de referencia APA 7.
 *
 * El texto formateado NO se escribe aquí: lo calcula el backend con
 * `servicio_citas_apa.py`, para que la regla viva en un solo lugar.
 */

const TIPOS = [
  { valor: "LIBRO", etiqueta: "Libro" },
  { valor: "ARTICULO", etiqueta: "Artículo de revista" },
  { valor: "TESIS", etiqueta: "Tesis" },
  { valor: "WEB", etiqueta: "Página web" },
  { valor: "INFORME", etiqueta: "Informe" },
  { valor: "CONGRESO", etiqueta: "Ponencia de congreso" },
];

const VACIO = {
  tipo: "LIBRO",
  autores: "",
  anio: "",
  titulo: "",
  contenedor: "",
  volumen: "",
  numero: "",
  paginas: "",
  doi: "",
  url: "",
};

function Campo({ etiqueta, children, className }) {
  return (
    <label className={`flex flex-col gap-1 ${className || ""}`}>
      <span className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
        {etiqueta}
      </span>
      {children}
    </label>
  );
}

const CLASE_INPUT =
  "h-9 rounded-md border border-slate-300 bg-white px-2.5 text-[12.5px] text-slate-800 outline-none focus:border-[#003b7a] focus:ring-2 focus:ring-blue-100";

export function FormularioReferencia({ alGuardar, alCerrar, guardando }) {
  const [datos, setDatos] = useState(VACIO);
  const [error, setError] = useState("");

  const cambiar = (campo) => (evento) =>
    setDatos((previo) => ({ ...previo, [campo]: evento.target.value }));

  const enviar = (evento) => {
    evento.preventDefault();
    setError("");

    const autores = datos.autores
      .split(/[;\n]/)
      .map((linea) => linea.trim())
      .filter(Boolean)
      .map((linea) => {
        const [apellido, nombre] = linea.split(",").map((parte) => parte.trim());
        return { apellido, nombre: nombre || null };
      });

    if (!autores.length || !autores[0].apellido) {
      setError("Escribe al menos un autor con el formato «Apellido, Nombre».");
      return;
    }
    if (!datos.titulo.trim()) {
      setError("El título es obligatorio.");
      return;
    }

    alGuardar({
      tipo: datos.tipo,
      autores,
      anio: datos.anio ? Number(datos.anio) : null,
      titulo: datos.titulo.trim(),
      contenedor: datos.contenedor.trim() || null,
      volumen: datos.volumen.trim() || null,
      numero: datos.numero.trim() || null,
      paginas: datos.paginas.trim() || null,
      doi: datos.doi.trim() || null,
      url: datos.url.trim() || null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <form
        onSubmit={enviar}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-[14px] font-semibold text-slate-900">Nueva referencia APA 7</h3>
            <p className="text-[11px] text-slate-500">
              El texto de la bibliografía se calcula automáticamente.
            </p>
          </div>
          <button type="button" onClick={alCerrar} className="rounded-md p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-3 px-5 py-4 sm:grid-cols-2">
          <Campo etiqueta="Tipo">
            <select className={CLASE_INPUT} value={datos.tipo} onChange={cambiar("tipo")}>
              {TIPOS.map((tipo) => (
                <option key={tipo.valor} value={tipo.valor}>
                  {tipo.etiqueta}
                </option>
              ))}
            </select>
          </Campo>

          <Campo etiqueta="Año">
            <input
              className={CLASE_INPUT}
              inputMode="numeric"
              placeholder="2024"
              value={datos.anio}
              onChange={cambiar("anio")}
            />
          </Campo>

          <Campo etiqueta="Autores (uno por línea: Apellido, Nombre)" className="sm:col-span-2">
            <textarea
              rows={2}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-2 text-[12.5px] text-slate-800 outline-none focus:border-[#003b7a] focus:ring-2 focus:ring-blue-100"
              placeholder={"Vargas Cieza, Ana María\nRíos, Miguel"}
              value={datos.autores}
              onChange={cambiar("autores")}
            />
          </Campo>

          <Campo etiqueta="Título" className="sm:col-span-2">
            <input
              className={CLASE_INPUT}
              placeholder="Gestión de inventarios en pequeñas empresas"
              value={datos.titulo}
              onChange={cambiar("titulo")}
            />
          </Campo>

          <Campo etiqueta="Revista, editorial o universidad" className="sm:col-span-2">
            <input
              className={CLASE_INPUT}
              placeholder="Revista de Administración / Editorial Universitaria / UNT"
              value={datos.contenedor}
              onChange={cambiar("contenedor")}
            />
          </Campo>

          <Campo etiqueta="Volumen">
            <input className={CLASE_INPUT} value={datos.volumen} onChange={cambiar("volumen")} />
          </Campo>
          <Campo etiqueta="Número">
            <input className={CLASE_INPUT} value={datos.numero} onChange={cambiar("numero")} />
          </Campo>
          <Campo etiqueta="Páginas">
            <input
              className={CLASE_INPUT}
              placeholder="45-63"
              value={datos.paginas}
              onChange={cambiar("paginas")}
            />
          </Campo>
          <Campo etiqueta="DOI">
            <input
              className={CLASE_INPUT}
              placeholder="10.1234/ra.2024.12.2"
              value={datos.doi}
              onChange={cambiar("doi")}
            />
          </Campo>
          <Campo etiqueta="URL" className="sm:col-span-2">
            <input className={CLASE_INPUT} value={datos.url} onChange={cambiar("url")} />
          </Campo>

          {error && (
            <p className="sm:col-span-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={alCerrar}
            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-[12px] text-slate-700 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#003b7a] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#002b5c] disabled:opacity-60"
          >
            {guardando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            Agregar referencia
          </button>
        </div>
      </form>
    </div>
  );
}
