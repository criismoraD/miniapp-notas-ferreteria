import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import Image from "@tiptap/extension-image";
import Superscript from "@tiptap/extension-superscript";
import Subscript from "@tiptap/extension-subscript";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Eye,
  EyeOff,
  FileDown,
  History,
  ListTree,
  Loader2,
  MessageSquare,
  Send,
  X,
} from "lucide-react";

import { CintaEditorTesis } from "@/componentes/editor_tesis/CintaEditorTesis";
import { LienzoTesis } from "@/componentes/editor_tesis/LienzoTesis";
import { PanelIndiceTesis } from "@/componentes/editor_tesis/PanelIndiceTesis";
import { PanelReferenciasTesis } from "@/componentes/editor_tesis/PanelReferenciasTesis";
import { PanelVersionesTesis } from "@/componentes/editor_tesis/PanelVersionesTesis";
import { PanelComentariosTesis } from "@/componentes/editor_tesis/PanelComentariosTesis";
import { PanelCronogramaTesis } from "@/componentes/editor_tesis/PanelCronogramaTesis";
import { ModalPublicarVersion } from "@/componentes/editor_tesis/ModalPublicarVersion";
import { BarraEstadoTesis } from "@/componentes/editor_tesis/BarraEstadoTesis";
import { BarraMovilTesis } from "@/componentes/editor_tesis/BarraMovilTesis";
import { FormularioReferencia } from "@/componentes/editor_tesis/FormularioReferencia";
import { ModalImportarWord } from "@/componentes/editor_tesis/ModalImportarWord";
import { SaltoPagina } from "@/lib/extensionSaltoPagina";
import {
  contarImagenesPendientes,
  olvidarImagenesSubidas,
  subirImagenesPendientes,
} from "@/lib/imagenesPendientes";
import { urlImagenTesis } from "@/lib/urlImagenTesis";
import {
  descargarRespaldoLocal,
  guardarBorradorLocal,
  leerArchivoDeRespaldo,
  leerBorradorLocal,
} from "@/lib/almacenamientoLocalTesis";
import { obtenerProyectoDeMiCartera } from "@/servicios/servicioAsesorPortal";
import {
  anularVersion,
  cambiarEstadoComentario,
  crearComentario,
  crearHitoCronograma,
  crearReferencia,
  crearVersion,
  descargarDocumento,
  eliminarHitoCronograma,
  eliminarReferencia,
  extraerMensajeDeError,
  generarCronogramaDesdeCuotas,
  guardarBorrador,
  listarComentarios,
  listarReferencias,
  listarVersiones,
  obtenerCronograma,
  obtenerDocumento,
  previsualizarCita,
  subirImagenEditor,
} from "@/servicios/servicioEditorTesisPortal";
import { cn } from "@/lib/utilidades";

/**
 * Extensión de imagen que traduce `almacenamiento:<clave>` a una URL servible.
 *
 * El JSON del documento guarda la clave (estable y liviana). Al pintar, el
 * atributo `src` se reescribe con el endpoint autenticado y el token vigente,
 * así una imagen publicada hoy se sigue viendo después de renovar la sesión.
 */
const ImagenTesis = Image.extend({
  renderHTML({ HTMLAttributes }) {
    return [
      "img",
      {
        ...this.options.HTMLAttributes,
        ...HTMLAttributes,
        src: urlImagenTesis(HTMLAttributes.src),
      },
    ];
  },
});

const EXTENSIONES = [
  StarterKit.configure({ heading: { levels: [1, 2, 3, 4, 5] } }),
  Underline,
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  Table.configure({ resizable: true }),
  TableRow,
  TableHeader,
  TableCell,
  // allowBase64 se conserva para pegar imágenes de otras apps y para abrir
  // documentos antiguos; al guardar, el backend las compacta a R2.
  ImagenTesis.configure({ inline: false, allowBase64: true }),
  Superscript,
  Subscript,
  SaltoPagina,
];

const PESTANAS_PANEL = [
  { clave: "indice", etiqueta: "Índice", Icono: ListTree },
  { clave: "referencias", etiqueta: "Referencias", Icono: BookOpen },
  { clave: "versiones", etiqueta: "Versiones", Icono: History },
  { clave: "comentarios", etiqueta: "Comentarios", Icono: MessageSquare },
];

function contarPalabras(json) {
  const recorrer = (nodo) => {
    if (!nodo) return "";
    if (Array.isArray(nodo)) return nodo.map(recorrer).join(" ");
    if (typeof nodo === "string") return nodo;
    if (nodo.type === "text") return nodo.text || "";
    return recorrer(nodo.content);
  };
  return recorrer(json?.content)
    .split(/\s+/)
    .filter(Boolean).length;
}

function contarCapitulos(json) {
  return (json?.content || []).filter(
    (nodo) => nodo.type === "heading" && Number(nodo.attrs?.level) === 1,
  ).length;
}

function escaparHtml(texto) {
  return String(texto || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function useEsMovil() {
  const [esMovil, setEsMovil] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches,
  );
  useEffect(() => {
    const consulta = window.matchMedia("(max-width: 767px)");
    const manejar = (evento) => setEsMovil(evento.matches);
    consulta.addEventListener("change", manejar);
    return () => consulta.removeEventListener("change", manejar);
  }, []);
  return esMovil;
}

export default function EditorTesis() {
  const { proyectoId } = useParams();
  const navegar = useNavigate();
  const esMovil = useEsMovil();

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [documento, setDocumento] = useState(null);
  const [proyecto, setProyecto] = useState(null);
  const [versiones, setVersiones] = useState([]);
  const [referencias, setReferencias] = useState([]);
  const [comentarios, setComentarios] = useState([]);
  const [cronograma, setCronograma] = useState([]);
  const [guardandoCronograma, setGuardandoCronograma] = useState(false);
  const [borradorLocal, setBorradorLocal] = useState(null);

  const [pestana, setPestana] = useState("inicio");
  const [panelActivo, setPanelActivo] = useState("indice");
  const [panelAbierto, setPanelAbierto] = useState(!esMovil);
  const [zoom, setZoom] = useState(100);
  const [modoBorrador, setModoBorrador] = useState(false);
  const [enfoque, setEnfoque] = useState(false);
  const [ortografiaActiva, setOrtografiaActiva] = useState(true);
  const [vistaPreviaLimpia, setVistaPreviaLimpia] = useState(false);

  const [palabras, setPalabras] = useState(0);
  const [capitulos, setCapitulos] = useState(0);
  // Imágenes que están solo en la laptop (aún no viajaron al servidor).
  const [imagenesPendientes, setImagenesPendientes] = useState(0);
  const [estadoGuardado, setEstadoGuardado] = useState("guardado");
  const [ultimaVezGuardado, setUltimaVezGuardado] = useState("");

  const [modalPublicar, setModalPublicar] = useState(false);
  const [publicando, setPublicando] = useState(false);
  const [modalExportar, setModalExportar] = useState(false);
  const [modalReferencia, setModalReferencia] = useState(false);
  const [modalImportar, setModalImportar] = useState(false);
  const [guardandoReferencia, setGuardandoReferencia] = useState(false);
  const [eliminandoReferencia, setEliminandoReferencia] = useState(null);
  const [creandoComentario, setCreandoComentario] = useState(false);
  const [subiendoRespaldo, setSubiendoRespaldo] = useState(false);

  const documentoRef = useRef(null);
  const temporizadorRef = useRef(null);
  const temporizadorLocalRef = useRef(null);
  const archivoRespaldoRef = useRef(null);
  const contenidoAplicadoRef = useRef(false);

  useEffect(() => {
    documentoRef.current = documento;
  }, [documento]);

  const mostrarAviso = useCallback((texto) => {
    setAviso(texto);
    window.clearTimeout(mostrarAviso._temporizador);
    mostrarAviso._temporizador = window.setTimeout(() => setAviso(""), 3200);
  }, []);

  // -------------------------------------------------------------------------
  // Carga inicial
  // -------------------------------------------------------------------------
  useEffect(() => {
    let vigente = true;

    async function cargar() {
      try {
        setCargando(true);
        setError("");

        const respuesta = await obtenerDocumento(proyectoId);
        if (!vigente) return;

        const documentoCargado = respuesta.documento;
        setDocumento(documentoCargado);
        documentoRef.current = documentoCargado;

        const [listaVersiones, listaReferencias, detalleProyecto, datosCronograma] =
          await Promise.all([
            listarVersiones(documentoCargado.id).catch(() => []),
            listarReferencias(documentoCargado.id).catch(() => []),
            obtenerProyectoDeMiCartera(proyectoId).catch(() => null),
            obtenerCronograma(proyectoId).catch(() => ({ hitos: [] })),
          ]);

        if (!vigente) return;
        setVersiones(listaVersiones);
        setReferencias(listaReferencias);
        setProyecto(detalleProyecto);
        setCronograma(datosCronograma?.hitos ?? []);

        const palabrasIniciales = contarPalabras(documentoCargado.contenido_borrador);
        setPalabras(palabrasIniciales);
        setCapitulos(contarCapitulos(documentoCargado.contenido_borrador));
        setImagenesPendientes(
          contarImagenesPendientes(documentoCargado.contenido_borrador),
        );

        const local = await leerBorradorLocal(proyectoId).catch(() => null);
        if (vigente && local && JSON.stringify(local.contenido) !== JSON.stringify(documentoCargado.contenido_borrador)) {
          setBorradorLocal(local);
        }

        const listaComentarios = await listarComentarios(documentoCargado.id).catch(() => []);
        if (vigente) setComentarios(listaComentarios);
      } catch (excepcion) {
        if (vigente) setError(extraerMensajeDeError(excepcion));
      } finally {
        if (vigente) setCargando(false);
      }
    }

    cargar();
    return () => {
      vigente = false;
      // La caché firma->clave es de la pestaña y vale para este proyecto.
      // Al cambiar de proyecto (o salir del editor) se olvida para no
      // reutilizar claves de imágenes de otro documento.
      olvidarImagenesSubidas();
    };
  }, [proyectoId]);

  // -------------------------------------------------------------------------
  // Guardado en la nube
  // -------------------------------------------------------------------------
  const guardarEnNube = useCallback(
    async (json, totalPalabras) => {
      const actual = documentoRef.current;
      if (!actual) return false;
      setEstadoGuardado("guardando");
      try {
        // Las imágenes viven en la laptop mientras se edita. Aquí, al
        // guardar, se suben y el JSON viaja liviano: solo referencias.
        // Si una subida falla, se manda el base64 y el backend lo compacta.
        const { contenido: contenidoParaGuardar, subidas } =
          await subirImagenesPendientes(json, (archivo) =>
            subirImagenEditor(actual.id, archivo),
          );
        if (subidas > 0) {
          mostrarAviso(
            subidas === 1
              ? "Imagen guardada en el servidor."
              : `${subidas} imágenes guardadas en el servidor.`,
          );
        }

        const actualizado = await guardarBorrador(actual.id, {
          contenido: contenidoParaGuardar,
          conteoPalabras: totalPalabras,
          configuracionPagina: actual.configuracion_pagina,
        });
        documentoRef.current = { ...actual, ...actualizado };
        setDocumento((previo) => (previo ? { ...previo, ...actualizado } : previo));
        // Se recuenta sobre el árbol que acaba de viajar: lo que quedó en
        // base64 es exactamente lo que falló al subir.
        setImagenesPendientes(contarImagenesPendientes(contenidoParaGuardar));
        setEstadoGuardado("guardado");
        setUltimaVezGuardado(
          `Guardado ${new Date().toLocaleTimeString("es-PE", {
            hour: "2-digit",
            minute: "2-digit",
          })}`,
        );
        return true;
      } catch (excepcion) {
        setEstadoGuardado("error");
        // Antes el fallo era silencioso y el asesor seguía escribiendo sobre
        // un guardado que no existía. Ahora se avisa.
        mostrarAviso(
          `No se pudo guardar: ${extraerMensajeDeError(excepcion)}`,
        );
        return false;
      }
    },
    [mostrarAviso],
  );

  const programarGuardado = useCallback(
    (json, totalPalabras) => {
      if (temporizadorRef.current) window.clearTimeout(temporizadorRef.current);
      setEstadoGuardado("guardando");
      temporizadorRef.current = window.setTimeout(() => {
        guardarEnNube(json, totalPalabras);
      }, 3000);
    },
    [guardarEnNube],
  );

  const alActualizar = useCallback(
    (editorInstancia) => {
      const json = editorInstancia.getJSON();
      const total = contarPalabras(json);
      setPalabras(total);
      setCapitulos(contarCapitulos(json));
      setImagenesPendientes(contarImagenesPendientes(json));
      // La copia local se escribe con retardo corto: serializar el árbol en
      // cada tecla castiga los documentos largos sin aportar nada.
      if (temporizadorLocalRef.current) window.clearTimeout(temporizadorLocalRef.current);
      temporizadorLocalRef.current = window.setTimeout(() => {
        guardarBorradorLocal(proyectoId, {
          contenido: json,
          titulo: documentoRef.current?.titulo,
        });
      }, 500);

      programarGuardado(json, total);
    },
    [proyectoId, programarGuardado],
  );

  const editor = useEditor({
    extensions: EXTENSIONES,
    content: { type: "doc", content: [] },
    editorProps: {
      attributes: {
        class: "focus:outline-none",
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor: instancia }) => alActualizar(instancia),
  });

  // Va debajo de `useEditor`: su arreglo de dependencias lee `editor` en el
  // momento del render, y declararlo antes lanzaba
  // "Cannot access 'editor' before initialization".
  const alternarVistaPrevia = useCallback(() => {
    setVistaPreviaLimpia((prev) => {
      const siguiente = !prev;
      if (editor) {
        editor.setEditable(!siguiente);
      }
      if (siguiente) {
        mostrarAviso("Vista previa limpia (solo lectura). Presiona Esc para salir.");
      } else {
        mostrarAviso("Modo edición reanudado.");
      }
      return siguiente;
    });
  }, [editor, mostrarAviso]);

  // Tecla Escape para salir de vista previa limpia
  useEffect(() => {
    function manejarEscape(evento) {
      if (evento.key === "Escape" && vistaPreviaLimpia) {
        alternarVistaPrevia();
      }
    }
    window.addEventListener("keydown", manejarEscape);
    return () => window.removeEventListener("keydown", manejarEscape);
  }, [vistaPreviaLimpia, alternarVistaPrevia]);

  // Aplica el contenido del documento una sola vez.
  useEffect(() => {
    if (!editor || !documento || contenidoAplicadoRef.current) return;
    editor.commands.setContent(documento.contenido_borrador, false);
    contenidoAplicadoRef.current = true;
    const total = contarPalabras(documento.contenido_borrador);
    setPalabras(total);
    setCapitulos(contarCapitulos(documento.contenido_borrador));
    setImagenesPendientes(contarImagenesPendientes(documento.contenido_borrador));
  }, [editor, documento]);

  // Guarda lo pendiente al salir de la página: primero local (síncrono para
  // el usuario) y luego el envío a la nube, que sigue su curso aunque el
  // componente se desmonte.
  useEffect(() => {
    return () => {
      if (temporizadorRef.current) window.clearTimeout(temporizadorRef.current);
      if (temporizadorLocalRef.current) window.clearTimeout(temporizadorLocalRef.current);
      if (editor) {
        const json = editor.getJSON();
        guardarBorradorLocal(proyectoId, {
          contenido: json,
          titulo: documentoRef.current?.titulo,
        });
        guardarEnNube(json, contarPalabras(json));
      }
    };
  }, [editor, proyectoId, guardarEnNube]);

  const guardarAhora = useCallback(() => {
    if (!editor) return;
    const json = editor.getJSON();
    guardarEnNube(json, contarPalabras(json));
    mostrarAviso("Documento guardado en la nube.");
  }, [editor, guardarEnNube, mostrarAviso]);

  // -------------------------------------------------------------------------
  // Acciones del documento
  // -------------------------------------------------------------------------
  const irATitulo = useCallback(
    (orden) => {
      if (!editor) return;
      const titulos = editor.view.dom.querySelectorAll("h1, h2, h3, h4, h5");
      const destino = titulos[orden];
      if (destino) destino.scrollIntoView({ behavior: "smooth", block: "center" });
      if (esMovil) setPanelAbierto(false);
    },
    [editor, esMovil],
  );

  const insertarSalto = useCallback(() => {
    editor?.chain().focus().insertarSaltoPagina().run();
  }, [editor]);

  const insertarTabla = useCallback(() => {
    editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  }, [editor]);

  const insertarImagen = useCallback(
    async (evento) => {
      const archivo = evento.target.files?.[0];
      evento.target.value = "";
      if (!archivo || !editor) return;

      if (archivo.size > 8 * 1024 * 1024) {
        mostrarAviso("La imagen supera los 8 MB. Comprímela antes de insertarla.");
        return;
      }

      // La imagen NO sale de la laptop al insertarla: se incrusta como base64
      // y se guarda en el borrador local (IndexedDB). La subida a R2 ocurre
      // recién en el siguiente guardado (ver `guardarEnNube`), donde el JSON
      // que viaja al servidor ya lleva solo la referencia de la imagen.
      const lector = new FileReader();
      lector.onload = () => {
        editor
          .chain()
          .focus()
          .setImage({ src: lector.result, alt: archivo.name })
          .run();
      };
      lector.readAsDataURL(archivo);
    },
    [editor, mostrarAviso],
  );

  /**
   * Aplica lo que devolvio el modal de importacion de Word.
   *
   * INSERTAR_EN_POSICION: el backend no guarda nada a proposito; se inserta en
   * el cursor y el autoguardado se encarga del resto. Los otros dos modos ya
   * escribieron en la base, asi que se recarga el borrador para que el lienzo
   * y el servidor no diverjan.
   */
  const aplicarImportacionWord = useCallback(
    async (resultado) => {
      if (!editor) return;
      const nodos = resultado?.contenido_convertido?.content ?? [];

      if (resultado?.modo_importacion === "INSERTAR_EN_POSICION") {
        if (!nodos.length) {
          mostrarAviso("El Word no tenia contenido que insertar.");
          return;
        }
        editor.chain().focus().insertContent(nodos).run();
        mostrarAviso(`${resultado.bloques_importados} bloque(s) insertados en el cursor.`);
        return;
      }

      try {
        const respuesta = await obtenerDocumento(proyectoId);
        const cargado = respuesta.documento;
        setDocumento(cargado);
        documentoRef.current = cargado;
        editor.commands.setContent(cargado.contenido_borrador);
        setPalabras(contarPalabras(cargado.contenido_borrador));
        setCapitulos(contarCapitulos(cargado.contenido_borrador));
        setVersiones(await listarVersiones(cargado.id).catch(() => []));
      } catch (excepcion) {
        mostrarAviso(extraerMensajeDeError(excepcion));
        return;
      }

      mostrarAviso(
        resultado.version_respaldo_id
          ? "Word importado. El borrador anterior quedo guardado como respaldo privado."
          : "Word importado al documento.",
      );
    },
    [editor, proyectoId, mostrarAviso],
  );

  const insertarCita = useCallback(
    async (referencia) => {
      if (!editor || !documento) return;
      try {
        const resultado = await previsualizarCita(documento.id, {
          claveCita: referencia.clave_cita,
        });
        editor.chain().focus().insertContent(`${resultado.cita} `).run();
        if (esMovil) setPanelAbierto(false);
        mostrarAviso(`Cita insertada: ${resultado.cita}`);
      } catch (excepcion) {
        mostrarAviso(extraerMensajeDeError(excepcion));
      }
    },
    [editor, documento, esMovil, mostrarAviso],
  );

  const actualizarBibliografia = useCallback(() => {
    if (!editor || !referencias.length) {
      mostrarAviso("Agrega al menos una referencia para generar la bibliografía.");
      return;
    }
    const yaExiste = editor
      .getJSON()
      .content.some(
        (nodo) =>
          nodo.type === "heading" &&
          (nodo.content || [])
            .map((hijo) => hijo.text || "")
            .join(" ")
            .trim()
            .toUpperCase() === "REFERENCIAS",
      );
    if (yaExiste) {
      mostrarAviso("Ya existe una sección REFERENCIAS. Elimínala antes de regenerarla.");
      return;
    }

    const lineas = referencias
      .slice()
      .sort((a, b) =>
        String(a.autores?.[0]?.apellido || "").localeCompare(String(b.autores?.[0]?.apellido || "")),
      )
      .map(
        (referencia) =>
          `<p style="text-indent:-1.27cm;margin-left:1.27cm;text-align:left">${escaparHtml(
            referencia.texto_apa,
          )}</p>`,
      )
      .join("");

    editor
      .chain()
      .focus()
      .setTextSelection(editor.state.doc.content.size)
      .insertContent(`<h1>REFERENCIAS</h1>${lineas}`)
      .run();
    mostrarAviso("Bibliografía insertada al final del documento.");
  }, [editor, referencias, mostrarAviso]);

  const abrirPanel = useCallback(
    (clave) => {
      setPanelActivo(clave);
      setPanelAbierto(true);
    },
    [],
  );

  // -------------------------------------------------------------------------
  // Cronograma academico
  // -------------------------------------------------------------------------
  const recargarCronograma = useCallback(async () => {
    const datos = await obtenerCronograma(proyectoId).catch(() => ({ hitos: [] }));
    setCronograma(datos?.hitos ?? []);
    return datos?.hitos ?? [];
  }, [proyectoId]);

  const agregarHito = useCallback(
    async ({ nombre, fechaLimite }) => {
      setGuardandoCronograma(true);
      try {
        const creado = await crearHitoCronograma(proyectoId, {
          nombre,
          fechaLimite,
        });
        await recargarCronograma();
        mostrarAviso(`Hito "${nombre}" agregado al cronograma.`);
        return creado;
      } catch (excepcion) {
        mostrarAviso(extraerMensajeDeError(excepcion));
        return false;
      } finally {
        setGuardandoCronograma(false);
      }
    },
    [proyectoId, recargarCronograma, mostrarAviso],
  );

  const quitarHito = useCallback(
    async (hito) => {
      const confirmado = window.confirm(
        `¿Quitar "${hito.nombre}" del cronograma?`,
      );
      if (!confirmado) return;
      setGuardandoCronograma(true);
      try {
        await eliminarHitoCronograma(proyectoId, hito.id);
        await recargarCronograma();
        mostrarAviso("Hito eliminado del cronograma.");
      } catch (excepcion) {
        mostrarAviso(extraerMensajeDeError(excepcion));
      } finally {
        setGuardandoCronograma(false);
      }
    },
    [proyectoId, recargarCronograma, mostrarAviso],
  );

  const generarCronogramaDesdeLasCuotas = useCallback(async () => {
    setGuardandoCronograma(true);
    try {
      const datos = await generarCronogramaDesdeCuotas(proyectoId);
      setCronograma(datos?.hitos ?? []);
      mostrarAviso("Cronograma generado con las fechas de las cuotas.");
    } catch (excepcion) {
      mostrarAviso(extraerMensajeDeError(excepcion));
    } finally {
      setGuardandoCronograma(false);
    }
  }, [proyectoId, mostrarAviso]);

  const publicarVersion = useCallback(
    async (datos) => {
      if (!documento) return;
      setPublicando(true);
      try {
        // Publicar congela el borrador guardado. Si el asesor insertó una
        // imagen hace dos segundos, el autoguardado aún no corrió: se fuerza
        // ahora para que la foto inmutable y el DOCX del R2 incluyan la
        // imagen con su clave definitiva y no un base64 a medio subir.
        if (editor) {
          const json = editor.getJSON();
          const guardado = await guardarEnNube(json, contarPalabras(json));
          if (!guardado) {
            mostrarAviso(
              "No se pudo guardar el borrador, así que la versión no se publicó. Revisa tu conexión e inténtalo otra vez.",
            );
            return;
          }
        }
        await crearVersion(documento.id, datos);
        const lista = await listarVersiones(documento.id);
        setVersiones(lista);
        // Una entrega final cierra su hito: el cronograma cambia de estado.
        await recargarCronograma();
        setModalPublicar(false);
        setPestana("revisar");
        mostrarAviso("Versión publicada correctamente.");
      } catch (excepcion) {
        mostrarAviso(extraerMensajeDeError(excepcion));
      } finally {
        setPublicando(false);
      }
    },
    [documento, editor, guardarEnNube, mostrarAviso, recargarCronograma],
  );

  const retirarVersion = useCallback(
    async (version) => {
      if (!documento) return;
      const motivo = window.prompt(
        `¿Retirar la versión v${version.numero_version} «${version.titulo_version}»?\n\n` +
          "Dejará de verse en el portal del cliente. El historial se conserva.\n\n" +
          "Motivo (opcional):",
        "",
      );
      if (motivo === null) return; // el asesor canceló
      setPublicando(true);
      try {
        await anularVersion(documento.id, version.id, motivo);
        const lista = await listarVersiones(documento.id);
        setVersiones(lista);
        // Si esa versión había cerrado un hito, el hito vuelve a pendiente.
        await recargarCronograma();
        mostrarAviso("Versión retirada: ya no se muestra en el portal.");
      } catch (excepcion) {
        mostrarAviso(extraerMensajeDeError(excepcion));
      } finally {
        setPublicando(false);
      }
    },
    [documento, mostrarAviso, recargarCronograma],
  );

  const cargarVersionEnEditor = useCallback(
    (version) => {
      if (!editor) return;
      const confirmado = window.confirm(
        `¿Cargar la versión v${version.numero_version} en el editor? Reemplazará lo que tienes ahora; el borrador anterior queda en el historial.`,
      );
      if (!confirmado) return;
      editor.commands.setContent(version.contenido, false);
      const total = contarPalabras(version.contenido);
      setPalabras(total);
      setCapitulos(contarCapitulos(version.contenido));
      guardarEnNube(editor.getJSON(), total);
      mostrarAviso(`Versión v${version.numero_version} cargada en el editor.`);
    },
    [editor, guardarEnNube, mostrarAviso],
  );

  const exportar = useCallback(
    async (formato) => {
      if (!documento) return;
      setModalExportar(false);
      try {
        const nombre = (documento.titulo || "tesis")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-zA-Z0-9]+/g, "_")
          .replace(/^_+|_+$/g, "")
          .toLowerCase();
        await descargarDocumento(documento.id, formato, `${nombre || "tesis"}_borrador`);
        mostrarAviso(`Archivo .${formato} generado.`);
      } catch (excepcion) {
        mostrarAviso(extraerMensajeDeError(excepcion));
      }
    },
    [documento, mostrarAviso],
  );

  const descargarRespaldo = useCallback(() => {
    if (!editor || !documento) return;
    descargarRespaldoLocal(proyectoId, documento, editor.getJSON());
    mostrarAviso("Copia local descargada.");
  }, [editor, documento, proyectoId, mostrarAviso]);

  const restaurarRespaldo = useCallback(
    async (evento) => {
      const archivo = evento.target.files?.[0];
      evento.target.value = "";
      if (!archivo || !editor) return;
      setSubiendoRespaldo(true);
      try {
        const paquete = await leerArchivoDeRespaldo(archivo);
        const confirmado = window.confirm(
          "¿Restaurar esta copia? Reemplazará el contenido actual del editor.",
        );
        if (!confirmado) return;
        editor.commands.setContent(paquete.contenido, false);
        const total = contarPalabras(paquete.contenido);
        setPalabras(total);
        setCapitulos(contarCapitulos(paquete.contenido));
        await guardarEnNube(editor.getJSON(), total);
        mostrarAviso("Copia restaurada y guardada.");
      } catch (excepcion) {
        mostrarAviso(excepcion.message || "No se pudo leer el respaldo.");
      } finally {
        setSubiendoRespaldo(false);
      }
    },
    [editor, guardarEnNube, mostrarAviso],
  );

  const recuperarBorradorLocal = useCallback(() => {
    if (!editor || !borradorLocal) return;
    editor.commands.setContent(borradorLocal.contenido, false);
    const total = contarPalabras(borradorLocal.contenido);
    setPalabras(total);
    setCapitulos(contarCapitulos(borradorLocal.contenido));
    setBorradorLocal(null);
    guardarEnNube(editor.getJSON(), total);
    mostrarAviso("Se recuperó el borrador guardado en este dispositivo.");
  }, [editor, borradorLocal, guardarEnNube, mostrarAviso]);

  // -------------------------------------------------------------------------
  // Referencias y comentarios
  // -------------------------------------------------------------------------
  const agregarReferencia = useCallback(
    async (datos) => {
      if (!documento) return;
      setGuardandoReferencia(true);
      try {
        const nueva = await crearReferencia(documento.id, datos);
        setReferencias((previas) => [...previas, nueva]);
        setModalReferencia(false);
        mostrarAviso("Referencia agregada a la biblioteca.");
      } catch (excepcion) {
        mostrarAviso(extraerMensajeDeError(excepcion));
      } finally {
        setGuardandoReferencia(false);
      }
    },
    [documento, mostrarAviso],
  );

  const borrarReferencia = useCallback(
    async (referencia) => {
      if (!documento) return;
      if (!window.confirm(`¿Eliminar la referencia «${referencia.clave_cita}»?`)) return;
      setEliminandoReferencia(referencia.id);
      try {
        await eliminarReferencia(documento.id, referencia.id);
        setReferencias((previas) => previas.filter((item) => item.id !== referencia.id));
        mostrarAviso("Referencia eliminada.");
      } catch (excepcion) {
        mostrarAviso(extraerMensajeDeError(excepcion));
      } finally {
        setEliminandoReferencia(null);
      }
    },
    [documento, mostrarAviso],
  );

  const agregarComentario = useCallback(
    async (texto) => {
      if (!documento) return;
      setCreandoComentario(true);
      try {
        const nuevo = await crearComentario(documento.id, { texto });
        setComentarios((previos) => [nuevo, ...previos]);
      } catch (excepcion) {
        mostrarAviso(extraerMensajeDeError(excepcion));
      } finally {
        setCreandoComentario(false);
      }
    },
    [documento, mostrarAviso],
  );

  const alternarComentario = useCallback(
    async (comentario) => {
      try {
        const actualizado = await cambiarEstadoComentario(
          comentario.id,
          comentario.estado === "ABIERTO" ? "RESUELTO" : "ABIERTO",
        );
        setComentarios((previos) =>
          previos.map((item) => (item.id === actualizado.id ? actualizado : item)),
        );
      } catch (excepcion) {
        mostrarAviso(extraerMensajeDeError(excepcion));
      }
    },
    [mostrarAviso],
  );

  const estiloActual = useMemo(() => {
    if (!editor) return "p";
    for (const nivel of [1, 2, 3, 4, 5]) {
      if (editor.isActive("heading", { level: nivel })) return String(nivel);
    }
    if (editor.isActive("blockquote")) return "cita";
    return "p";
  }, [editor, editor?.state]);

  const cambiarEstilo = useCallback(
    (valor) => {
      if (!editor) return;
      if (valor === "p") editor.chain().focus().setParagraph().run();
      else if (valor === "cita") editor.chain().focus().toggleBlockquote().run();
      else editor.chain().focus().setHeading({ level: Number(valor) }).run();
    },
    [editor],
  );

  const configuracion = documento?.configuracion_pagina || documento?.plantilla?.configuracion_pagina || {};
  const tituloDocumento = documento?.titulo || proyecto?.titulo_tesis || "Documento de tesis";

  if (cargando) {
    return (
      <div className="flex h-[70vh] items-center justify-center text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Cargando el editor de tesis…
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto mt-10 max-w-lg rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
        <AlertCircle className="mx-auto mb-2 h-6 w-6 text-rose-600" />
        <p className="text-[13px] font-semibold text-rose-800">{error}</p>
        <button
          type="button"
          onClick={() => navegar("/asesor")}
          className="mt-4 rounded-md bg-rose-600 px-3.5 py-2 text-[12px] font-semibold text-white"
        >
          Volver a Gestión Académica
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden border border-slate-200 bg-slate-100">
      {/* Cabecera */}
      {vistaPreviaLimpia ? (
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#D4AF37]/35 bg-gradient-to-r from-[#071739] via-[#0F265C] to-[#0A1B3F] px-4 py-2.5 text-white shadow-md z-30 animate-in fade-in duration-200">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D4AF37]/20 text-[#F3E5AB] border border-[#D4AF37]/40 shadow-xs">
              <Eye className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-[13px] font-bold text-white tracking-wide">
                  Vista Previa Limpia
                </p>
                <span className="rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider">
                  Solo Lectura
                </span>
              </div>
              <p className="text-[10.5px] text-slate-300 truncate max-w-md">
                {tituloDocumento} · Hoja A4 como la verá el cliente e impresa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-xs">
              <button
                type="button"
                onClick={() => setZoom((prev) => Math.max(50, prev - 10))}
                className="hover:text-[#F3E5AB] px-1.5 font-bold transition-colors"
                title="Alejar"
              >
                -
              </button>
              <span className="font-mono text-[11px] text-[#F3E5AB] px-1">{zoom}%</span>
              <button
                type="button"
                onClick={() => setZoom((prev) => Math.min(200, prev + 10))}
                className="hover:text-[#F3E5AB] px-1.5 font-bold transition-colors"
                title="Acercar"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={alternarVistaPrevia}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D4AF37] px-3.5 py-1.5 text-xs font-bold text-[#071b33] shadow-md transition-all hover:brightness-105 active:scale-95"
              title="Salir de la vista previa (Esc)"
            >
              <EyeOff className="h-3.5 w-3.5" />
              Salir de vista previa
              <kbd className="hidden sm:inline-block rounded bg-black/20 px-1.5 py-0.5 text-[9px] font-mono text-[#071b33]">
                Esc
              </kbd>
            </button>
          </div>
        </header>
      ) : (
        <header className="flex shrink-0 items-center gap-2.5 border-b border-white/10 bg-[#071b33] px-3 py-2 text-white">
          <button
            type="button"
            onClick={() => navegar("/asesor")}
            className="grid h-8 w-8 place-items-center rounded-md border border-white/15 bg-white/5 hover:bg-white/15"
            title="Volver a Gestión Académica"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold">{tituloDocumento}</p>
            <p className="truncate text-[10px] text-slate-400">
              {proyecto?.cliente_nombre ? `${proyecto.cliente_nombre} · ` : ""}
              {documento?.plantilla?.codigo || "APA7"} ·{" "}
              {documento?.plantilla?.universidad || "Norma general"}
            </p>
          </div>

          <span className="hidden rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-[#f0dfa8] sm:inline">
            Borrador privado
          </span>

          <button
            type="button"
            onClick={alternarVistaPrevia}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11.5px] font-medium text-slate-100 transition-all hover:bg-white/20"
            title="Ver la hoja A4 limpia sin paneles ni barras (Solo Lectura)"
          >
            <Eye className="h-3.5 w-3.5 text-[#F3E5AB]" />
            <span className="hidden sm:inline">Vista Previa</span>
          </button>

          <button
            type="button"
            onClick={() => setModalPublicar(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#d4af37] px-2.5 py-1.5 text-[11.5px] font-bold text-[#0a1a2f] hover:brightness-105"
          >
            <Send className="h-3.5 w-3.5" /> Publicar
          </button>
          <button
            type="button"
            onClick={() => setModalExportar(true)}
            className="hidden items-center gap-1.5 rounded-md border border-white/20 px-2.5 py-1.5 text-[11.5px] hover:bg-white/10 sm:inline-flex"
          >
            <FileDown className="h-3.5 w-3.5" /> Exportar
          </button>
        </header>
      )}

      {/* Aviso de borrador local */}
      {!vistaPreviaLimpia && borradorLocal && (
        <div className="flex shrink-0 items-center gap-2 border-b border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-800">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span className="min-w-0 flex-1">
            Hay un borrador guardado en este dispositivo más reciente que el de la nube.
          </span>
          <button
            type="button"
            onClick={recuperarBorradorLocal}
            className="rounded border border-amber-300 bg-white px-2 py-0.5 font-semibold text-amber-800"
          >
            Recuperar
          </button>
          <button
            type="button"
            onClick={() => setBorradorLocal(null)}
            className="rounded px-1.5 py-0.5 text-amber-700 hover:bg-amber-100"
          >
            Descartar
          </button>
        </div>
      )}

      {/* Cinta o barra móvil */}
      {!vistaPreviaLimpia && (
        esMovil ? (
          <BarraMovilTesis
            editor={editor}
            alAbrirPanel={abrirPanel}
            alInsertarCita={() => abrirPanel("referencias")}
            alPublicar={() => setModalPublicar(true)}
            estiloActual={estiloActual}
            alCambiarEstilo={cambiarEstilo}
          />
        ) : (
          <CintaEditorTesis
            editor={editor}
            pestana={pestana}
            alCambiarPestana={setPestana}
            alInsertarSalto={insertarSalto}
            alInsertarTabla={insertarTabla}
            alInsertarImagen={insertarImagen}
            alImportarWord={() => setModalImportar(true)}
            alAbrirPanel={abrirPanel}
            alPublicar={() => setModalPublicar(true)}
            alExportar={() => setModalExportar(true)}
            alGuardarRespaldo={descargarRespaldo}
            alRestaurarRespaldo={() => archivoRespaldoRef.current?.click()}
            alActualizarBibliografia={actualizarBibliografia}
            alGuardarAhora={guardarAhora}
            estadoGuardado={estadoGuardado}
            zoom={zoom}
            alCambiarZoom={(delta) => setZoom((previo) => Math.max(50, Math.min(200, previo + delta)))}
            modoBorrador={modoBorrador}
            alCambiarModo={(modo) => setModoBorrador(modo === "borrador")}
            alAlternarEnfoque={() => setEnfoque((previo) => !previo)}
            alAlternarOrtografia={() => setOrtografiaActiva((previo) => !previo)}
            ortografiaActiva={ortografiaActiva}
            alAlternarVistaPrevia={alternarVistaPrevia}
          />
        )
      )}

      <input
        ref={archivoRespaldoRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={restaurarRespaldo}
      />

      {/* Cuerpo */}
      <div className="flex min-h-0 flex-1">
        {!vistaPreviaLimpia && !esMovil && panelAbierto && !enfoque && (
          <aside className="flex w-[260px] shrink-0 flex-col border-r border-slate-200 bg-slate-50">
            <div className="flex border-b border-slate-200 bg-white">
              {PESTANAS_PANEL.map((item) => (
                <button
                  key={item.clave}
                  type="button"
                  onClick={() => setPanelActivo(item.clave)}
                  title={item.etiqueta}
                  className={cn(
                    "flex flex-1 flex-col items-center gap-0.5 border-b-2 border-transparent py-1.5 text-[9px] font-semibold uppercase tracking-wide text-slate-500",
                    panelActivo === item.clave && "border-[#003b7a] text-[#003b7a]",
                  )}
                >
                  <item.Icono className="h-3.5 w-3.5" />
                  {item.etiqueta}
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-2">
              {panelActivo === "indice" && (
                <PanelIndiceTesis editor={editor} alIrATitulo={irATitulo} />
              )}
              {panelActivo === "referencias" && (
                <PanelReferenciasTesis
                  referencias={referencias}
                  alInsertarCita={insertarCita}
                  alAbrirFormulario={() => setModalReferencia(true)}
                  alEliminar={borrarReferencia}
                  eliminando={eliminandoReferencia}
                />
              )}
              {panelActivo === "versiones" && (
                <>
                  <PanelCronogramaTesis
                    hitos={cronograma}
                    alCrear={agregarHito}
                    alEliminar={quitarHito}
                    alGenerarDesdeCuotas={generarCronogramaDesdeLasCuotas}
                    ocupado={guardandoCronograma}
                  />
                  <PanelVersionesTesis
                    versiones={versiones}
                    alRestaurar={cargarVersionEnEditor}
                    alPublicar={() => setModalPublicar(true)}
                    alAnular={retirarVersion}
                  />
                </>
              )}
              {panelActivo === "comentarios" && (
                <PanelComentariosTesis
                  comentarios={comentarios}
                  alCrear={agregarComentario}
                  alCambiarEstado={alternarComentario}
                  creando={creandoComentario}
                />
              )}
            </div>
          </aside>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          {editor && (
            <LienzoTesis
              editor={editor}
              configuracion={configuracion}
              zoom={esMovil ? 100 : zoom}
              modoBorrador={modoBorrador || esMovil}
            />
          )}
        </div>

        {esMovil && panelAbierto && (
          <div className="fixed inset-0 z-40 flex flex-col bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
              <div className="flex gap-1">
                {PESTANAS_PANEL.map((item) => (
                  <button
                    key={item.clave}
                    type="button"
                    onClick={() => setPanelActivo(item.clave)}
                    className={cn(
                      "rounded-md px-2 py-1 text-[11px] font-semibold text-slate-600",
                      panelActivo === item.clave && "bg-blue-50 text-[#003b7a]",
                    )}
                  >
                    {item.etiqueta}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setPanelAbierto(false)} className="p-1 text-slate-500">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              {panelActivo === "indice" && (
                <PanelIndiceTesis editor={editor} alIrATitulo={irATitulo} />
              )}
              {panelActivo === "referencias" && (
                <PanelReferenciasTesis
                  referencias={referencias}
                  alInsertarCita={insertarCita}
                  alAbrirFormulario={() => setModalReferencia(true)}
                  alEliminar={borrarReferencia}
                  eliminando={eliminandoReferencia}
                />
              )}
              {panelActivo === "versiones" && (
                <>
                  <PanelCronogramaTesis
                    hitos={cronograma}
                    alCrear={agregarHito}
                    alEliminar={quitarHito}
                    alGenerarDesdeCuotas={generarCronogramaDesdeLasCuotas}
                    ocupado={guardandoCronograma}
                  />
                  <PanelVersionesTesis
                    versiones={versiones}
                    alRestaurar={cargarVersionEnEditor}
                    alPublicar={() => setModalPublicar(true)}
                    alAnular={retirarVersion}
                  />
                </>
              )}
              {panelActivo === "comentarios" && (
                <PanelComentariosTesis
                  comentarios={comentarios}
                  alCrear={agregarComentario}
                  alCambiarEstado={alternarComentario}
                  creando={creandoComentario}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {!vistaPreviaLimpia && (
        <BarraEstadoTesis
          palabras={palabras}
          capitulos={capitulos}
          zoom={esMovil ? 100 : zoom}
          alCambiarZoom={(delta) => setZoom((previo) => Math.max(50, Math.min(200, previo + delta)))}
          estadoGuardado={estadoGuardado}
          ultimaVezGuardado={ultimaVezGuardado}
          imagenesPendientes={imagenesPendientes}
        />
      )}

      <ModalPublicarVersion
        abierto={modalPublicar}
        alCerrar={() => setModalPublicar(false)}
        alPublicar={publicarVersion}
        // El cronograma vive en su propio estado: es la unica fuente viva,
        // porque crear un hito desde el modal o desde el panel lo actualiza.
        entregables={cronograma}
        guardando={publicando}
        alCrearHito={agregarHito}
        guardandoHito={guardandoCronograma}
      />

      <ModalImportarWord
        abierto={modalImportar}
        documentoId={documento?.id}
        alCerrar={() => setModalImportar(false)}
        alTerminar={aplicarImportacionWord}
      />

      {modalReferencia && (
        <FormularioReferencia
          alGuardar={agregarReferencia}
          alCerrar={() => setModalReferencia(false)}
          guardando={guardandoReferencia}
        />
      )}

      {modalExportar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-[14px] font-semibold text-slate-900">Exportar documento</h3>
              <p className="text-[11px] text-slate-500">
                Se genera al vuelo desde el borrador actual, con los estilos de la plantilla.
              </p>
            </div>
            <div className="space-y-2 px-5 py-4">
              <button
                type="button"
                onClick={() => exportar("docx")}
                className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2.5 text-left hover:border-[#003b7a] hover:bg-blue-50"
              >
                <FileDown className="h-4 w-4 text-[#003b7a]" />
                <span>
                  <span className="block text-[12px] font-semibold text-slate-800">Word (.docx)</span>
                  <span className="block text-[10.5px] text-slate-500">
                    Estilos reales, índice actualizable y bibliografía APA.
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => exportar("pdf")}
                className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2.5 text-left hover:border-[#003b7a] hover:bg-blue-50"
              >
                <FileDown className="h-4 w-4 text-[#7c2d12]" />
                <span>
                  <span className="block text-[12px] font-semibold text-slate-800">PDF</span>
                  <span className="block text-[10.5px] text-slate-500">
                    A4 con márgenes de la plantilla y numeración de página.
                  </span>
                </span>
              </button>
            </div>
            <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-5 py-3">
              <button
                type="button"
                onClick={() => setModalExportar(false)}
                className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-[12px] text-slate-700"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {aviso && (
        <div className="pointer-events-none fixed bottom-12 left-1/2 z-[60] -translate-x-1/2 rounded-lg bg-slate-900 px-3.5 py-2 text-[11.5px] text-white shadow-xl">
          {aviso}
        </div>
      )}

      {subiendoRespaldo && (
        <div className="fixed inset-0 z-[55] grid place-items-center bg-slate-950/30">
          <Loader2 className="h-6 w-6 animate-spin text-white" />
        </div>
      )}
    </div>
  );
}
