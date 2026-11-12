import { Fragment } from "react";

import { urlImagenTesis } from "@/lib/urlImagenTesis";

/**
 * Render de solo lectura del documento de tesis.
 *
 * No usa TipTap a propósito: el cliente no edita, así que cargar un editor
 * completo sería peso muerto. Se recorre el mismo JSON y se dibujan hojas A4
 * con la tipografía de la plantilla.
 */

const CSS_HOJA = `
.hoja-tesis-cliente {
  font-family: var(--fuente-tesis, "Times New Roman"), Georgia, serif;
  font-size: var(--tamano-tesis, 12pt);
  line-height: var(--interlineado-tesis, 2);
  color: #111827;
}
.hoja-tesis-cliente p {
  margin: 0;
  text-indent: var(--sangria-tesis, 1.27cm);
  text-align: justify;
}
.hoja-tesis-cliente h1,
.hoja-tesis-cliente h2,
.hoja-tesis-cliente h3,
.hoja-tesis-cliente h4,
.hoja-tesis-cliente h5 {
  margin: 0.6em 0 0.2em;
  text-indent: 0;
  line-height: 1.4;
}
.hoja-tesis-cliente h1 { text-align: center; text-transform: uppercase; font-weight: 700; }
.hoja-tesis-cliente h2 { text-align: left; font-weight: 700; }
.hoja-tesis-cliente h3 { text-align: left; font-weight: 700; font-style: italic; }
.hoja-tesis-cliente h4 { text-align: left; font-weight: 700; }
.hoja-tesis-cliente h5 { text-align: left; font-weight: 700; font-style: italic; }
.hoja-tesis-cliente blockquote { margin: 0.4em 0 0.4em 1.27cm; }
.hoja-tesis-cliente ul,
.hoja-tesis-cliente ol { margin: 0.3em 0 0.5em 1.27cm; padding-left: 0.6cm; }
.hoja-tesis-cliente li p { text-indent: 0; text-align: left; }
.hoja-tesis-cliente table {
  width: 100%;
  border-collapse: collapse;
  margin: 0.5em 0;
  font-size: 0.92em;
  table-layout: fixed;
}
.hoja-tesis-cliente th,
.hoja-tesis-cliente td {
  border: 1px solid #111;
  padding: 4px 6px;
  vertical-align: top;
  text-align: left;
}
.hoja-tesis-cliente th { background: #f5f5f5; font-weight: 700; }
.hoja-tesis-cliente th p,
.hoja-tesis-cliente td p { text-indent: 0; text-align: left; }
.hoja-tesis-cliente img { max-width: 100%; height: auto; display: block; margin: 0.4em auto; }
.hoja-tesis-cliente .salto-pagina-lectura {
  height: 0;
  margin: 1.4em 0;
  border-top: 1px dashed #cbd5e1;
}
.hoja-tesis-cliente .salto-pagina-lectura span {
  display: none;
}
.hoja-tesis-cliente--borrador { font-size: 11.5pt; line-height: 1.6; }
@media (max-width: 767px) {
  .hoja-tesis-cliente { font-size: 10.5pt; line-height: 1.55; }
  .hoja-tesis-cliente p { text-align: left; }
}
@media print {
  .hoja-tesis-cliente .salto-pagina-lectura { break-after: page; }
  .tesis-bloqueada { display: none !important; }
}
`;

function conMarcas(texto, marcas, clave) {
  let elemento = <Fragment key={clave}>{texto}</Fragment>;
  (marcas || []).forEach((marca, indice) => {
    const claveInterna = `${clave}-${indice}`;
    if (marca.type === "bold") elemento = <strong key={claveInterna}>{elemento}</strong>;
    else if (marca.type === "italic") elemento = <em key={claveInterna}>{elemento}</em>;
    else if (marca.type === "underline") elemento = <u key={claveInterna}>{elemento}</u>;
    else if (marca.type === "strike") elemento = <s key={claveInterna}>{elemento}</s>;
    else if (marca.type === "superscript") elemento = <sup key={claveInterna}>{elemento}</sup>;
    else if (marca.type === "subscript") elemento = <sub key={claveInterna}>{elemento}</sub>;
  });
  return elemento;
}

function TextoEnLinea({ nodo }) {
  return (nodo.content || []).map((hijo, indice) => {
    if (hijo.type === "hardBreak") return <br key={indice} />;
    if (hijo.type !== "text") return <TextoEnLinea key={indice} nodo={hijo} />;
    return conMarcas(hijo.text || "", hijo.marks, indice);
  });
}

function Bloque({ nodo, indice }) {
  const tipo = nodo.type;

  if (tipo === "paragraph") {
    return (
      <p>
        <TextoEnLinea nodo={nodo} />
      </p>
    );
  }

  if (tipo === "heading") {
    const nivel = Math.min(Math.max(Number(nodo.attrs?.level || 1), 1), 5);
    const Etiqueta = `h${nivel}`;
    return (
      <Etiqueta>
        <TextoEnLinea nodo={nodo} />
      </Etiqueta>
    );
  }

  if (tipo === "blockquote") {
    return (
      <blockquote>
        {(nodo.content || []).map((hijo, posicion) => (
          <Bloque key={posicion} nodo={hijo} indice={posicion} />
        ))}
      </blockquote>
    );
  }

  if (tipo === "bulletList" || tipo === "orderedList") {
    const Etiqueta = tipo === "bulletList" ? "ul" : "ol";
    return (
      <Etiqueta>
        {(nodo.content || []).map((item, posicion) => (
          <li key={posicion}>
            {(item.content || []).map((hijo, subindice) => (
              <Bloque key={subindice} nodo={hijo} indice={subindice} />
            ))}
          </li>
        ))}
      </Etiqueta>
    );
  }

  if (tipo === "table") {
    const filas = (nodo.content || []).filter((fila) => fila.type === "tableRow");
    return (
      <table>
        <tbody>
          {filas.map((fila, posicionFila) => (
            <tr key={posicionFila}>
              {(fila.content || []).map((celda, posicionCelda) => {
                const Etiqueta = celda.type === "tableHeader" ? "th" : "td";
                return (
                  <Etiqueta key={posicionCelda}>
                    {(celda.content || []).map((hijo, subindice) => (
                      <Bloque key={subindice} nodo={hijo} indice={subindice} />
                    ))}
                  </Etiqueta>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  if (tipo === "image") {
    const src = nodo.attrs?.src;
    if (!src) return null;
    // Las versiones nuevas guardan `almacenamiento:<clave>`; las antiguas
    // conservan el data URI. La helper deja pasar ambos sin romper nada.
    return (
      <img
        src={urlImagenTesis(src)}
        alt={nodo.attrs?.alt || "Figura de la tesis"}
        loading="lazy"
      />
    );
  }

  if (tipo === "horizontalRule") return <hr />;

  if (tipo === "saltoPagina" || tipo === "pageBreak") {
    return (
      <div className="salto-pagina-lectura" aria-hidden="true">
        <span>Salto de página</span>
      </div>
    );
  }

  if (nodo.content) {
    return (
      <>
        {nodo.content.map((hijo, posicion) => (
          <Bloque key={posicion} nodo={hijo} indice={posicion} />
        ))}
      </>
    );
  }

  return null;
}

function MarcaDeAgua() {
  const filas = Array.from({ length: 9 });
  const columnas = Array.from({ length: 3 });
  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
      <div className="flex h-full w-full flex-col justify-between py-10">
        {filas.map((_, fila) => (
          <div key={fila} className="flex justify-around">
            {columnas.map((__, columna) => (
              <span
                key={columna}
                className="select-none whitespace-nowrap text-[13px] font-bold uppercase tracking-widest text-slate-400/40"
                style={{ transform: "rotate(-28deg)" }}
              >
                Vista previa · CEA Group · Regularizar cuota
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function HojaTesisCliente({ contenido, configuracion, bloqueado, tema = "blanco" }) {
  const config = configuracion || {};
  const margenSuperior = Number(config.margen_superior_cm ?? 2.54);
  const margenInferior = Number(config.margen_inferior_cm ?? 2.54);
  const margenIzquierdo = Number(config.margen_izquierdo_cm ?? 2.54);
  const margenDerecho = Number(config.margen_derecho_cm ?? 2.54);

  const coloresTema = {
    blanco: "bg-white text-[#111827] shadow-[0_1px_3px_rgba(15,23,42,0.16),0_18px_44px_rgba(15,23,42,0.10)]",
    sepia: "bg-[#fbf0d9] text-[#433422] shadow-[0_1px_3px_rgba(67,52,34,0.16),0_18px_44px_rgba(67,52,34,0.15)] border border-[#edd7af]",
    oscuro: "bg-[#1e293b] text-[#f1f5f9] shadow-[0_1px_3px_rgba(0,0,0,0.5),0_18px_44px_rgba(0,0,0,0.4)] border border-[#334155]",
  };

  const estilo = {
    "--fuente-tesis": `"${config.fuente || "Times New Roman"}"`,
    "--tamano-tesis": `${Number(config.tamano_fuente_pt ?? 12)}pt`,
    "--interlineado-tesis": Number(config.interlineado ?? 2),
    "--sangria-tesis": `${Number(config.sangria_primera_linea_cm ?? 1.27)}cm`,
    width: "21cm",
    minHeight: "29.7cm",
    paddingTop: `${margenSuperior}cm`,
    paddingBottom: `${margenInferior}cm`,
    paddingLeft: `${margenIzquierdo}cm`,
    paddingRight: `${margenDerecho}cm`,
    userSelect: bloqueado ? "none" : "auto",
    WebkitUserSelect: bloqueado ? "none" : "auto",
  };

  return (
    <div className="relative">
      <style>{CSS_HOJA}</style>
      {bloqueado && <MarcaDeAgua />}
      <div
        className={`hoja-tesis-cliente relative mx-auto rounded-sm transition-colors duration-200 ${coloresTema[tema] || coloresTema.blanco}`}
        style={estilo}
      >
        {(contenido?.content || []).map((nodo, indice) => (
          <Bloque key={indice} nodo={nodo} indice={indice} />
        ))}
      </div>
    </div>
  );
}
