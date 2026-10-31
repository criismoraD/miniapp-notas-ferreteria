/**
 * Nodo atómico para el salto de página.
 *
 * TipTap no trae saltos de página porque en HTML no existen; el documento de
 * tesis sí los necesita (preliminares, capítulos). Se guarda como un bloque
 * `saltoPagina` en el JSON y el exportador lo traduce a `w:br type="page"`.
 */

import { Node, mergeAttributes } from "@tiptap/core";

export const SaltoPagina = Node.create({
  name: "saltoPagina",
  group: "block",
  atom: true,
  selectable: true,
  draggable: false,

  parseHTML() {
    return [{ tag: "div[data-salto-pagina]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-salto-pagina": "true",
        class: "salto-pagina-tesis",
      }),
      ["span", { class: "salto-pagina-tesis__texto" }, "Salto de página"],
    ];
  },

  addCommands() {
    return {
      insertarSaltoPagina:
        () =>
        ({ commands }) =>
          commands.insertContent({ type: this.name }),
    };
  },
});
