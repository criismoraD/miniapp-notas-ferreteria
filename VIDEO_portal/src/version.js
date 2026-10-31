// ============================================================
// VERSION UNICA DEL PORTAL DEL CLIENTE — CEA GROUP
// ------------------------------------------------------------
// ESTE ARCHIVO ES LA FUENTE UNICA DE VERDAD de la version del
// Portal del Cliente. Ningun otro archivo debe escribir el numero
// de version a mano.
//
// La insignia se renderiza en el pie del portal, dentro de
// componentes/diseno/CascaronPortal.jsx.
//
// INCREMENTO
// Sumar 0.01 en el segundo componente por cada despliegue
// (V0.01 -> V0.02 -> V0.03 -> ...). El primer componente (mayor)
// solo se modifica cuando el usuario lo indique de forma
// explicita.
//
// HISTORIAL
// 0.14 — Baul de archivos del expediente, modo sepia/oscuro en el visor de
//        tesis, buscador rapido Ctrl+K, reporte imprimible, chat con notas de
//        voz y acceso a Cursos desde el portal del cliente.
// 0.13 — Login con Google en produccion: el Client ID se valida y se completa
//        antes de entregarlo a Google Identity Services. El despliegue quedo con
//        VITE_GOOGLE_CLIENT_ID sin el sufijo ".apps.googleusercontent.com", asi
//        que Google no reconocia el cliente y respondia "Error 400:
//        origin_mismatch" aunque el origen si estuviera bien. Ahora, si el valor
//        llega truncado se completa, y si no tiene forma de Client ID el boton no
//        se dibuja y la consola dice exactamente que revisar.
// 0.12 — Portal del Cliente publicado en Cloudflare Pages con el subdominio
//        portal.grupoceaperu.com. Se agregan Pages Functions que reenvian /api
//        y /portal a Cloud Run (sin CORS) y la base del API pasa a ser relativa
//        en produccion. Las recargas de las rutas del SPA ya funcionan en el
//        subdominio.
// 0.11 — Editor de Tesis APA 7 en el portal del asesor: cinta de opciones,
//        lienzo con hojas A4, indice automatico, referencias APA, versiones,
//        comentarios, respaldo local en el dispositivo y modo movil. Incluye
//        la importacion de un Word (.docx) para seguir editandolo aqui, con
//        tres modos: en el cursor, al final o reemplazando el borrador (con
//        respaldo privado automatico). Se retira el editor colaborativo: el
//        tesista ya no escribe nada, solo visualiza y descarga los avances
//        publicados, con el candado de cuotas vencidas.
//        RNF-01 en el editor: el titulo del proyecto, el nombre del .docx
//        exportado y la firma de los comentarios del tesista se muestran solo
//        con el PRIMER NOMBRE. La limpieza se hace al leer, asi que el dato
//        guardado queda intacto para el backoffice.
// 0.08 — Editor Word colaborativo del documento de trabajo (TipTap con tablas,
//        alineacion, encabezados, exportar a Word e imprimir, guardado con
//        marcas de tiempo y aviso de quien mas esta editando) y resumen
//        inteligente del chat con IA (resumen ejecutivo, acuerdos, proximos
//        pasos y participantes). Ademas: avisos de privacidad en el portal y
//        ajustes en Mi Expediente, Mis Proyectos y la ficha del proyecto.
// 0.07 — Carga mas ligera: cada pantalla se baja solo cuando se abre (la primera
//        descarga paso de 612 KB a 262 KB) y el editor de TipTap, que pesa 305 KB,
//        ya no se descarga hasta que el tesista pulsa "Escribir mi capitulo".
//        El editor del borrador ademas ya refleja lo que devuelve la IA y se
//        limpia al enviar.
// 0.06 — Chatalnivel de herramientas: se puede CORREGIR y BORRAR un mensaje propio
//        (el borrado es lógico: la burbuja desaparece pero el registro se
//        conserva como respaldo del expediente), BÚSQUEDA en el hilo y
//        RESPUESTAS RÁPIDAS por rol. Además, el editor del borrador ya refleja
//        lo que devuelve la IA y se limpia al enviar.
// 0.05 — Chat al estilo WhatsApp: lo propio a la derecha y lo del otro a la
//        izquierda, con el color según el rol de quien mira (dorado oscuro
//        para el asesor, azul para el cliente) y etiqueta de autor correcta.
//        El login del portal ya devuelve el id del propio usuario: sin él
//        ninguna burbuja podía reconocerse como propia.
// 0.04 — Cartera del asesor (solo ROLE_ADVISOR): Mis Proyectos con progreso,
//        semáforo y no leídos + ficha por proyecto con entregables y chat.
//        Rutas y menú separados por rol; el asesor ya no pisa el backoffice.
// Antes de este esquema unificado el portal seguia una numeracion
// semantica de tres segmentos (1.1.0, 1.2.0) que se reinicia
// aqui. Ese historial queda archivado en el historial de Git.
// ============================================================

// Version visible del Portal del Cliente (pie del portal).
export const VERSION_PORTAL = "0.14";
