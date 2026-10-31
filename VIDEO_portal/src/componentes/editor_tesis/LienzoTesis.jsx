import { EditorContent } from "@tiptap/react";

/**
 * Lienzo A4 del editor de tesis.
 *
 * En escritorio dibuja una hoja real de 21 × 29,7 cm con los márgenes de la
 * plantilla. En móvil el ancho se adapta y desaparece el efecto de hoja, para
 * que el texto nunca se desborde horizontalmente.
 */

const CSS_DOCUMENTO = `
.documento-tesis .ProseMirror {
  outline: none;
  min-height: 12cm;
  word-break: break-word;
}
.documento-tesis .ProseMirror > * + * { margin-top: 0; }
.documento-tesis p {
  margin: 0;
  text-indent: var(--sangria);
  text-align: justify;
}
.documento-tesis h1,
.documento-tesis h2,
.documento-tesis h3,
.documento-tesis h4,
.documento-tesis h5 {
  margin: 0.6em 0 0.2em;
  text-indent: 0;
  line-height: 1.4;
}
.documento-tesis h1 { text-align: center; text-transform: uppercase; font-weight: 700; }
.documento-tesis h2 { text-align: left; font-weight: 700; }
.documento-tesis h3 { text-align: left; font-weight: 700; font-style: italic; }
.documento-tesis h4 { text-align: left; font-weight: 700; }
.documento-tesis h5 { text-align: left; font-weight: 700; font-style: italic; }
.documento-tesis blockquote {
  margin: 0.4em 0 0.4em 1.27cm;
  padding: 0;
  border: none;
  font-style: normal;
}
.documento-tesis ul,
.documento-tesis ol {
  margin: 0.3em 0 0.5em 1.27cm;
  padding-left: 0.6cm;
}
.documento-tesis li { margin: 0; }
.documento-tesis li p { text-indent: 0; text-align: left; }
.documento-tesis table {
  border-collapse: collapse;
  width: 100%;
  margin: 0.4em 0;
  font-size: 0.92em;
  table-layout: fixed;
}
.documento-tesis th,
.documento-tesis td {
  border: 1px solid #111;
  padding: 4px 6px;
  vertical-align: top;
  text-align: left;
}
.documento-tesis th { font-weight: 700; background: #f5f5f5; }
.documento-tesis th p,
.documento-tesis td p { text-indent: 0; text-align: left; }
.documento-tesis img { max-width: 100%; height: auto; display: block; margin: 0.4em auto; }
.documento-tesis hr { border: none; border-top: 1px solid #cbd5e1; margin: 0.8em 0; }
.documento-tesis .salto-pagina-tesis {
  position: relative;
  height: 0;
  margin: 1.4em 0;
  border-top: 1px dashed #cbd5e1;
  user-select: none;
}
.documento-tesis .salto-pagina-tesis__texto {
  position: absolute;
  right: 0;
  top: -0.8em;
  background: #fff;
  padding: 0 4px;
  font-family: "Segoe UI", system-ui, sans-serif;
  font-size: 9px;
  color: #94a3b8;
  letter-spacing: 0.4px;
  text-indent: 0;
}
.documento-tesis .ProseMirror-selectednode {
  outline: 2px solid #d4af37;
}
@media (max-width: 767px) {
  .hoja-tesis {
    width: 100% !important;
    min-height: auto !important;
    padding: 14px 14px 40px !important;
    box-shadow: none !important;
    border-radius: 0 !important;
  }
  .documento-tesis { font-size: 12pt !important; }
  .documento-tesis .salto-pagina-tesis__texto { display: none; }
}
@media print {
  .documento-tesis .salto-pagina-tesis { break-after: page; }
}
`;

export function LienzoTesis({ editor, configuracion, zoom = 100, modoBorrador = false }) {
  const config = configuracion || {};
  const margenSuperior = Number(config.margen_superior_cm ?? 2.54);
  const margenInferior = Number(config.margen_inferior_cm ?? 2.54);
  const margenIzquierdo = Number(config.margen_izquierdo_cm ?? 2.54);
  const margenDerecho = Number(config.margen_derecho_cm ?? 2.54);
  const fuente = config.fuente || "Times New Roman";
  const tamano = Number(config.tamano_fuente_pt ?? 12);
  const interlineado = Number(config.interlineado ?? 2);
  const sangria = Number(config.sangria_primera_linea_cm ?? 1.27);

  const estiloHoja = modoBorrador
    ? {
        width: "100%",
        maxWidth: "52rem",
        minHeight: "auto",
        padding: "2rem 2.5rem",
        fontFamily: `"${fuente}", Georgia, serif`,
        fontSize: `${tamano}pt`,
        lineHeight: interlineado,
        "--sangria": `${sangria}cm`,
      }
    : {
        width: "21cm",
        minHeight: "29.7cm",
        paddingTop: `${margenSuperior}cm`,
        paddingBottom: `${margenInferior}cm`,
        paddingLeft: `${margenIzquierdo}cm`,
        paddingRight: `${margenDerecho}cm`,
        fontFamily: `"${fuente}", Georgia, serif`,
        fontSize: `${tamano}pt`,
        lineHeight: interlineado,
        "--sangria": `${sangria}cm`,
      };

  return (
    <div className="flex-1 overflow-auto bg-slate-200/70 px-3 py-6 sm:px-6">
      <style>{CSS_DOCUMENTO}</style>
      <div
        className="mx-auto origin-top transition-transform"
        style={{
          transform: `scale(${zoom / 100})`,
          width: modoBorrador ? "100%" : "21cm",
          maxWidth: "100%",
        }}
      >
        <div
          className="hoja-tesis documento-tesis mx-auto rounded-sm bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.16),0_16px_40px_rgba(15,23,42,0.10)]"
          style={estiloHoja}
        >
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}
