> **Vista previa actual:** videos APA 7 del 1 al 11. Los videos 9 al 11 se actualizaron con la misma voz, pausas más breves y aperturas 2D animadas; los videos 1 al 7 se preservan. El ZIP de descarga continúa incluyendo los videos 1 al 6.

> **Estado actual:** se conservan los videos finales APA 7 del 1 al 6 y hay nuevas propuestas de los videos 7 al 11 para revisión. Se retiraron las versiones anteriores de los videos APA 7 del 7 al 11 y los videos exportados de series anteriores, incluido AviMax. La vista previa genera un ZIP con los seis videos conservados. Las secciones históricas siguientes pueden describir entregas ya retiradas.

# Videos promocionales (9:16 y 16:9) · Manos a la Obra y GROUP CEA

Videos verticales con motion graphics para redes sociales (Reels / TikTok / Shorts / Estados).
Todo es **código**: la interfaz de la app, el personaje, los íconos y las transiciones se dibujan
en vectores; la música y los efectos se sintetizan; solo la locución viene de TTS.

Los cuatro usan como logo el **ícono real de la app** (robot asistente,
`res/drawable-xxxhdpi/ic_launcher_foreground.png`): en la marca, en la cabecera de la app dibujada
y en el mandil de Don José. Todos cierran con el botón **«Escríbenos por WhatsApp» y el número
997 489 442**, que la locución dice dígito por dígito mientras cada dígito se enciende en pantalla.

| Video | Archivo | Duración |
|---|---|---|
| **Anuncio · ferretería** | [`export/manos-a-la-obra_anuncio-ferreteria_35s_9x16.mp4`](export/manos-a-la-obra_anuncio-ferreteria_35s_9x16.mp4) | 34.9 s |
| **Tutorial «Así funciona» · ferretería** | [`export/manos-a-la-obra_tutorial-ferreteria_39s_9x16.mp4`](export/manos-a-la-obra_tutorial-ferreteria_39s_9x16.mp4) | 38.7 s |
| **Anuncio · cualquier negocio** | [`export/manos-a-la-obra_anuncio-negocios_35s_9x16.mp4`](export/manos-a-la-obra_anuncio-negocios_35s_9x16.mp4) | 34.9 s |
| **Tutorial «Así funciona» · cualquier negocio** | [`export/manos-a-la-obra_tutorial-negocios_39s_9x16.mp4`](export/manos-a-la-obra_tutorial-negocios_39s_9x16.mp4) | 39.5 s |

Todos: 1080×1920, 30 fps, H.264 High + AAC 48 kHz, −14 LUFS / ≤ −1.2 dBTP.


> **Esta rama no guarda los MP4.** Para liberar espacio se eliminaron todos los videos exportados (`export/*.mp4`, 33 videos, y el ZIP de «El jurado pregunta»: 570 MB). Siguen en el historial de git — por ejemplo `git checkout 0eb9524 -- video/export/<archivo>` — y cualquiera se vuelve a generar con `npm run build:<proyecto>` (las tablas de abajo conservan los nombres de archivo). La vista previa solo lista los videos que existen en `export/`.

## GROUP CEA · «¿Cómo elaborar un marco teórico?» (44 s)

[`export/group-cea_marco-teorico_44s_9x16.mp4`](export/group-cea_marco-teorico_44s_9x16.mp4) — video 1 de la serie de
tesis de GROUP CEA (grupoceaperu.com/tesis), con el mismo motor. Lo acompaña **el búho de GROUP CEA**
(`assets/cea/buho/`): un PNG con transparencia que flota abajo al centro, rebota suave mientras habla la locución y
cambia de expresión de vez en cuando con un pequeño «pop» (curioso, feliz, guiño, sorprendido, serio, pensativo y
emocionado, según lo que se dice). Usa los logos oficiales (`assets/cea/`) y los colores de marca medidos en ellos:
azul marino `#01255D` y dorado `#9E7024 → #D29D40`.

Guion adaptado de 60 s a 44 s (voz TTS `voice-02`, acelerada un 16 % sin cambiar el tono):

| Tiempo | Escena | Búho | Locución |
|---|---|---|---|
| 0–7.1 s | Gancho: hoja en blanco «Capítulo 1 · MARCO TEÓRICO»; los «?» se vuelven libros, artículos, birrete, lupa y comillas · «PASO A PASO» | curioso → feliz → guiño | ¿Estás elaborando tu tesis y no sabes cómo hacer el marco teórico? ¡Aquí te explicamos cómo organizarlo, paso a paso! |
| 7.1–16 s | Paso 1 · Busca antecedentes: buscador; 3 tesis y 3 artículos que se ordenan por año en una matriz (autor/año, tema, método, resultados) | feliz → sorprendido (las fichas se ordenan solas) → feliz | Primero, busca antecedentes. Revisa tesis y artículos científicos sobre tu tema: qué se investigó, con qué métodos, y qué resultados obtuvieron. |
| 16–25.4 s | Paso 2 · Bases teóricas: Variable 1 y Variable 2 unidas por una teoría y un modelo; «copiar y pegar» prohibido → foco con «Comprender» y «Relacionar» | serio («no se trata de copiar») → pensativo → emocionado | Segundo, identifica las teorías y modelos que explican tus variables. No se trata de copiar información, sino de comprenderla y relacionarla con tu investigación. |
| 25.4–31.7 s | Paso 3 · Conceptos clave: definiciones, fuentes confiables (revistas indexadas, repositorios, libros), citas que vuelan a su lugar y sello APA 7.ª | feliz | Tercero, define los conceptos clave con fuentes académicas confiables, y cita correctamente a los autores. |
| 31.7–39.5 s | ¡Y recuerda!: pila de textos copiados tachada → templo con «MARCO TEÓRICO» como base, columnas Antecedentes · Teorías · Conceptos y techo «TU INVESTIGACIÓN» | sorprendido → serio → feliz → emocionado (templo completo) | ¡Y recuerda! Un buen marco teórico no es una colección de textos copiados, sino una base científica que sustenta tu investigación. |
| 39.5–44.5 s | Logo completo de GROUP CEA, «Tu tesis, paso a paso.», botón «Escríbenos al WhatsApp · 997 489 442» y grupoceaperu.com; el búho dice «¡Síguenos!» | feliz → guiño | Sigue a Grupo CEA para aprender más sobre tu tesis. |

Para no pasar de 45 s se resumieron las escenas 2 y 3 y se omitió la segunda frase de la escena 4 («Recuerda que
cada apartado debe contribuir a comprender tu problema de investigación»). El WhatsApp y la web van solo en pantalla
(decir el número tomaría unos 5 s más). En el texto del TTS la marca se escribe «Grupo Cea», así la voz dice
«Grupo CEA».

**Expresiones del búho:** `assets/cea/buho/original.png` es la imagen de la marca (expresión «feliz»); las otras seis
se generaron con IA a partir de ella, conservando el personaje, y se recortaron con transparencia (760×760, el búho
apoyado abajo y del mismo ancho en todas, para que el cambio de expresión no salte). La tabla `BUHO_KEYS` del
storyboard dice qué expresión va en cada momento; para cambiar una expresión basta reemplazar su PNG.

## GROUP CEA · «¿Cómo elegir el tema de tu tesis?» (45 s)

[`export/group-cea_tema-tesis_45s_9x16.mp4`](export/group-cea_tema-tesis_45s_9x16.mp4) — video 2 de la serie, con el mismo
búho, la misma voz (`voice-02`), los mismos colores y el mismo cierre que el video 1 (estilo visual del guion: embudo
animado, tarjetas y tema de investigación delimitado).

Guion adaptado de 55–60 s a 44,7 s (voz acelerada un 18 % y pausas internas de 0,15 s como máximo):

| Tiempo | Escena | Búho | Locución |
|---|---|---|---|
| 0–7.3 s | Gancho: hoja «Capítulo 2 · TEMA DE TESIS» rodeada de 20 ideas (redes sociales, clima laboral, inteligencia artificial…) que caen en una lista desordenada (tachones, «¿?», flechas) · «¡CUIDADO!» · «Educación» sale de la lista, crece hasta no caber en la pantalla («DEMASIADO AMPLIO») y se enreda | curioso → sorprendido → serio | ¿Todavía no sabes qué tema elegir para tu tesis? ¡Cuidado! Un tema demasiado amplio puede complicar toda tu investigación. |
| 7.3–15.3 s | Paso 1 · Identifica un problema: panel de indicadores de una empresa; se resalta la rotación de personal (38 %) y sale el problema «¿Por qué renuncian los trabajadores?»; tarjetas de origen: entorno profesional, una organización, estudios anteriores | feliz → pensativo → sorprendido → feliz | Primero, identifica una situación que merezca ser investigada. Puede surgir de tu entorno profesional, de una organización o de estudios anteriores. |
| 15.3–23.1 s | Paso 2 · Verifica la información: una lupa revisa artículos, bases de datos y documentos (✓); «Fuentes académicas confiables» ✓; «Acceso a los datos» con un candado que se abre ✓; medidor de viabilidad → sello «¡VIABLE!» | pensativo → feliz → guiño | Segundo, comprueba que existan fuentes académicas confiables y que puedas acceder a los datos. Un tema interesante también debe ser viable. |
| 23.1–34.8 s | Paso 3 · Delimita el tema: embudo con cuatro filtros que se encienden con la voz (fenómeno ¿qué estudiarás?, población ¿en quiénes?, lugar ¿dónde?, periodo ¿cuándo? «si corresponde»); ejemplo: «Satisfacción laboral» (en general) cae por el embudo, suma «trabajadores», «Empresa ABC · Chiclayo» y «2025», y sale el «TEMA DELIMITADO» | feliz → curioso → emocionado | Tercero, delimita qué estudiarás, en quiénes, dónde y, cuando corresponda, en qué periodo. Por ejemplo, pasa de la satisfacción laboral en general a la de los trabajadores de una empresa específica. |
| 34.8–39.9 s | «Un tema bien delimitado»: la tarjeta del tema lleva a «Objetivos» (general, específicos) y «Preguntas» (¿qué…?, ¿cómo…?, ¿por qué…?) | feliz → emocionado | Un tema bien delimitado te ayuda a formular mejores objetivos y preguntas de investigación. |
| 39.9–44.7 s | Logo completo de GROUP CEA, «Te acompañamos en tu investigación.», botón «Escríbenos al WhatsApp · 997 489 442» y grupoceaperu.com; el búho dice «¡Guárdalo!» y luego «¡Síguenos!» | feliz → guiño | Guarda este video y síguenos para aprender más. |

Cambios al texto para no pasar de 45 s: «escoger un tema demasiado amplio» → «un tema demasiado amplio»; «de un problema
identificado en estudios anteriores» → «de estudios anteriores»; «los datos necesarios» → «los datos»; «viable de
investigar» → «viable»; y el ejemplo «puedes pasar de estudiar la satisfacción laboral en general a investigar la
satisfacción laboral de los trabajadores de una empresa específica» → «pasa de la satisfacción laboral en general a la
de los trabajadores de una empresa específica» (en pantalla se ve el tema completo). «Empresa ABC · Chiclayo · 2025»
es un ejemplo de relleno. La música usa la misma base que el video 1, con un golpe grave y un pulso tenso en
«¡Cuidado!» (marca `warn`) y el quiebre emotivo en la conclusión.

Las marcas de cada palabra se midieron con `tools/align_words.py` (alineación sin reconocimiento de voz: núcleos
silábicos + DTW contra las sílabas del texto, con la puntuación anclada a las pausas).

## Anuncio · ferretería (35 s)

| Tiempo | Escena | Locución |
|---|---|---|
| 0–4 s | Cuaderno de ventas que no cuadra, Don José frustrado | **Don José:** «¡Uy, otra vez no me cuadran las cuentas!» |
| 4–7.5 s | Ícono de la app, «Tu ferretería en tu celular», pantalla de Inicio | Con Manos a la Obra, tu ferretería cabe en tu celular. |
| 7.5–15.5 s | Venta por voz: transcripción, ítems y total | Registra tus ventas solo hablando. **Don José:** «Tres martillos de uña y dos cajas de clavos.» ¡Y listo, el total al instante! |
| 15.5–20 s | Foto de la lista escrita a mano + lectura con IA | Tómale foto a tu lista escrita a mano, y la inteligencia artificial la lee por ti. |
| 20–25 s | Cobro (Yape, Plin, efectivo + vuelto) y reporte del día | Cobra con Yape, Plin o efectivo, y revisa cuánto vendiste hoy. |
| 25–34.9 s | Cierre de marca + botón de WhatsApp con el número | Manos a la Obra: vende más, anota menos. Escríbenos al WhatsApp: 997 489 442. |

## Anuncio · cualquier negocio (35 s)

Misma estructura, sin nada exclusivo de ferretería: fondo con íconos de comercio y ejemplos de
varios rubros.

| Tiempo | Escena | Locución |
|---|---|---|
| 0–4 s | Cuaderno de ventas sueltas (y un fiado) que no cuadra | **Don José:** «¡Uy, otra vez no me cuadran las cuentas!» |
| 4–7.6 s | Ícono + «Tu *bodega · boutique · librería · cafetería · botica · ferretería* → **negocio** en tu celular»: con cada palabra el teléfono cambia de tienda | Con Manos a la Obra, tu negocio cabe en tu celular. |
| 7.6–15.5 s | Venta por voz en una cafetería (2 americanos + 2 queques = S/ 33.00) | Registra tus ventas solo hablando. **Don José:** «Vendí dos americanos y dos queques.» ¡Y listo, el total al instante! |
| 15.5–20 s | Lista de útiles escrita a mano leída con IA (librería) | Tómale foto a tu lista escrita a mano, y la inteligencia artificial la lee por ti. |
| 20–25 s | Cobro (efectivo S/ 50.00, vuelto S/ 17.00) y ventas del día | Cobra con Yape, Plin o efectivo, y revisa cuánto vendiste hoy. |
| 25–34.9 s | Cierre con dos negocios distintos (bodega y cafetería) + WhatsApp | Manos a la Obra: vende más, anota menos. Escríbenos al WhatsApp: 997 489 442. |

## Tutorial «Así funciona» · ferretería (39 s)

Recorre los flujos reales de `MainActivity.java`:

| Tiempo | Paso | Lo que se ve | Locución |
|---|---|---|---|
| 0–3.5 s | Intro | Se toca el ícono en la pantalla de inicio de Android → splash → Inicio | «Así funciona Manos a la Obra.» |
| 3.5–9.7 s | 1 · Agrega productos con una foto | Inventario → **Foto con IA** → cámara → «Procesando con IA…» → **Revisar producto** con foto mejorada (IA · FOTO MEJORADA), nombre, precio sugerido, categoría y descripción → stock → Guardar | «Primero, agrega tus productos con una foto: la inteligencia artificial completa sus datos.» |
| 9.7–16.2 s | 2 · Lee la lista de tu cliente | **Leer notas o listas** abre la cámara → «Leyendo tu nota con IA…» → «Podemos darle (3)» + «algo parecido» (llave francesa → Llave inglesa) → Añadir al carrito | «¿Un cliente trae su lista escrita a mano? Tómale foto, y la aplicación encuentra cada producto.» |
| 16.2–23.4 s | 3 · Registra ventas hablando | **Registrar hablando** → «Cuéntame tu venta» → dictado → «Anoté tu venta» (2 martillo de uña, 2 alicate universal · S/ 121.00) | «Para vender, solo habla.» **Don José:** «Vendí dos martillos y dos alicates.» «¡Y la venta queda lista!» |
| 23.4–27.7 s | 4 · Cobra y comparte la boleta | Cobro (Efectivo, recibido S/ 150.00, vuelto S/ 29.00) → «Generando boleta…» → Boleta B001-000125 → Compartir PDF | «Cobra como prefieras, y comparte la boleta en PDF.» |
| 27.7–31.3 s | 5 · Stock y ventas | Inventario: martillo 8 → 6 y alicate 7 → 5 · Ventas de hoy S/ 94.00 → S/ 215.00 | «El stock se descuenta solo, y ves tus ventas del día.» |
| 31.3–38.7 s | Cierre | Ícono + nombre + «Tu ferretería, en tu celular» + botón de WhatsApp con el número | «Escríbenos al WhatsApp: 997 489 442.» |

## Tutorial «Así funciona» · cualquier negocio (39.5 s)

Los mismos cinco pasos, pero cada uno en una tienda distinta (insignia de rubro junto a «PASO n/5»
y cambio de tienda con una transición circular):

| Tiempo | Paso | Rubro y ejemplo | Locución |
|---|---|---|---|
| 0–4.8 s | Intro | Ícono de la app + rubros alrededor del teléfono (bodega, boutique, librería, cafetería, botica, ferretería) | «Así funciona Manos a la Obra, en cualquier negocio.» |
| 4.8–10.9 s | 1 · Agrega productos con una foto | **Boutique:** foto de un polo → foto de catálogo + «Polo de algodón», S/ 25.00, categoría Polos | igual que el tutorial de ferretería |
| 10.9–17.5 s | 2 · Lee la lista de tu cliente | **Librería:** lista de útiles → cuadernos, colores y lápices + «sacapuntas → Tajador» | ″ |
| 17.5–24.2 s | 3 · Registra ventas hablando | **Cafetería** (rubro real «Venta de Café» de la app): «Vendí dos americanos y dos queques» → S/ 33.00 | ″ + **Don José:** «Vendí dos americanos y dos queques.» |
| 24.2–28.4 s | 4 · Cobra y comparte la boleta | Efectivo S/ 50.00, vuelto S/ 17.00, Boleta B001-000126 en PDF | ″ |
| 28.4–32 s | 5 · Stock y ventas | Americano 40 → 38, queque 18 → 16 · Hoy S/ 127.00 | ″ |
| 32–39.5 s | Cierre | Ícono con la corona de rubros + «Tu negocio, en tu celular» + WhatsApp | «Escríbenos al WhatsApp: 997 489 442.» |

Las frases de Don José se eligieron para que el dictado clásico (`matchProducts`) las procese igual que
en la app real: una sola cantidad para todos los productos y nombres cuya primera palabra tiene más de
4 letras («americanos» → Americano…, «queques» → Queque…).

La app trae de fábrica dos rubros (Ferretería y Venta de Café, botón 🔨/☕ de la cabecera); los
ejemplos de boutique y librería muestran la misma interfaz con otros productos y categorías.

## GROUP CEA · «¿Cómo elegir la metodología de tu tesis?» (44 s)

[`export/group-cea_metodologia_44s_9x16.mp4`](export/group-cea_metodologia_44s_9x16.mp4) — video 3 de la serie, con el
mismo búho, voz (`voice-02`), colores y cierre (estilo visual del guion: diagrama de decisión, rutas, gráficos y
entrevistas). El texto de la locución es **literal**, sin recortes: entra en 44,3 s con la voz acelerada un 18 % y pausas
internas de 0,15 s como máximo.

| Tiempo | Escena | Búho | Locución |
|---|---|---|---|
| 0–6.2 s | Gancho: hoja «Capítulo 3 · METODOLOGÍA» con el recuadro «Pregunta de investigación ¿…?», que sube y se divide en dos rutas punteadas desde un rombo de decisión: CUANTITATIVA (números y medición) y CUALITATIVA (experiencias y significados); el «?» del rombo se vuelve lupa, las rutas se balancean con «depende», se resalta la pregunta y unos puntos dorados recorren ambas rutas; zoom hacia la ruta 1 | confundido → idea (con un foco encendido sobre la cabeza) | ¿No sabes si tu tesis debe ser cuantitativa o cualitativa? La respuesta depende de lo que quieras investigar. |
| 6.2–14.9 s | Ruta 1 · Enfoque cuantitativo: tabla «Base de datos · encuesta» (N.°, edad, horas de estudio, nota); se marcan «VARIABLE X» y «VARIABLE Y»; las notas vuelan y se convierten en un gráfico de barras, aparecen los porcentajes (72 % aprobados) y un diagrama de dispersión con recta de regresión (r = 0,82); chips «Procedimientos estadísticos»: Media, Correlación, Regresión, p < 0,05 | feliz → pensativo → sorprendido | El enfoque cuantitativo es útil cuando necesitas medir variables, analizar datos numéricos o evaluar relaciones mediante procedimientos estadísticos. |
| 14.9–26.1 s | Ruta 2 · Enfoque cualitativo: grabadora de entrevista (● REC, la onda sigue la voz); las respuestas salen en burbujas de diálogo y se ordenan en categorías: EXPERIENCIAS «Al inicio me sentí perdida.», OPINIONES «El horario no me ayuda.», SIGNIFICADOS «Estudiar es superarme.»; técnicas: entrevistas, observación (el ojo parpadea) y análisis de documentos → «Según los objetivos del estudio» | feliz → curioso → riendo → guiño → pensativo | El enfoque cualitativo permite comprender experiencias, opiniones y significados. Puede utilizar entrevistas, observaciones y análisis de documentos, según los objetivos del estudio. |
| 26.1–34.9 s | ¿Cuál elegir? · Toma la decisión: nodo «METODOLOGÍA» que duda entre cuantitativa y cualitativa; cuatro tarjetas con ✓ (pregunta de investigación, objetivos, tipo de información «¿números o significados?», orientaciones metodológicas de tu universidad) se conectan con él → «ELEGIDA CON CRITERIO» (sin favorecer ningún enfoque) | serio → curioso → confiado | Antes de elegir, revisa tu pregunta de investigación, tus objetivos, el tipo de información que necesitas y las orientaciones metodológicas de tu universidad. |
| 34.9–40.3 s | «No elijas por lo fácil» → «Elige con criterio»: letrero de rutas; «Más fácil» tienta, se tacha y se cae; «La que responde a tu investigación» se despliega dorado con ✓ | preocupado → emocionado | No elijas una metodología solo porque parece más fácil. Elige la que responda mejor a tu investigación. |
| 40.3–44.3 s | Logo completo de GROUP CEA, «Investiga con criterio.», botón «Escríbenos al WhatsApp · 997 489 442» y grupoceaperu.com; el búho, con birrete, dice «¡Síguenos!» | birrete | ¡Síguenos para aprender más sobre tesis! |

**Seis expresiones nuevas del búho** (13 en total): confundido, idea, riendo, preocupado, confiado y birrete (con birrete
de graduación), generadas a partir de `original.png` y recortadas con `tools/buho_matte.py`. El script quita el fondo
blanco desde los bordes, abre los huecos blancos encerrados entre plumas, suaviza el borde sin halo blanco y escala y
ubica cada búho tomando como referencia sus lentes, para que coincida con los demás PNG (`python tools/buho_matte.py
crudo.png…` → `assets/cea/buho/<nombre>.png`). La música usa la base de la serie con un golpe en el dilema
«¿…o cualitativa?» (marca `warn`) y el quiebre emotivo en «No elijas…». Los datos de la tabla y de los gráficos y las
citas de las entrevistas son ejemplos de relleno.

## GROUP CEA · «¿Cómo analizar los resultados de tu tesis?» (44 s)

[`export/group-cea_resultados_44s_9x16.mp4`](export/group-cea_resultados_44s_9x16.mp4) — video 4 de la serie (estilo
visual del guion: hojas de cálculo, gráficos, datos resaltados y objetivos conectados). Es el primero con el **búho que
habla** (ver más abajo). Guion de 60 s condensado a 44,2 s (voz `voice-02` acelerada un 21 %):

| Tiempo | Escena | Búho | Locución |
|---|---|---|---|
| 0–5.5 s | Gancho: tarjeta «Capítulo 4 · RESULTADOS»; de ella salen los datos desordenados (números, «Mucho», «Poco», un «44»…), se agitan con «no sabes» y vuelan a sus celdas: se arma la hoja de cálculo `respuestas_encuesta.xlsx` · chips 1 Organiza · 2 Selecciona · 3 Interpreta | confundido → sorprendido → serio | ¿Ya recopilaste tus datos, pero no sabes cómo analizar los resultados de tu tesis? Presta atención. |
| 5.5–14.5 s | Paso 1 · Organiza los datos: una banda revisa la hoja fila por fila; la celda vacía se completa, el «44» (fuera de la escala 1–5) se corrige, las filas se ordenan por ID y la encuesta se codifica (Mucho 5 · Bastante 4 · Regular 3 · Poco 2 · Nada 1); marcas ✓ Completos, Bien registrados, Organizados y Codificados → «Listo para analizar» | curioso → feliz → pensativo | Primero, revisa que tus datos estén completos, bien registrados y organizados. Si usas encuestas, verifica la codificación de las respuestas antes de analizar. |
| 14.5–24.2 s | Paso 2 · Selecciona el análisis: tarjetas Objetivos, Diseño de investigación y Variables trazan una ruta hasta un rombo de decisión; un punto dorado elige «Estadística descriptiva» (histograma con la media) y luego «Pruebas inferenciales» (campana con p < 0,05) | feliz → pensativo → guiño | Segundo, selecciona el análisis según tus objetivos, el diseño de investigación y las características de tus variables. Puedes necesitar estadísticas descriptivas o pruebas inferenciales. |
| 24.2–35.3 s | Paso 3 · Interpreta los resultados: el gráfico «Nivel de satisfacción» (68 % alto) se conecta con el «Objetivo específico 1» y luego con la conclusión; «68 %», «p = 0,032» y «Media = 3,9» sueltos llevan «?» hasta que aparece la interpretación ✓; la conclusión exagerada «Todos los estudiantes del país están satisfechos» se tacha: «Tus datos no lo sostienen» | curioso → preocupado → pensativo → serio | Tercero, explica qué significan los resultados y cómo responden a tus objetivos. No basta con mostrar porcentajes o valores: interprétalos correctamente y evita conclusiones que tus datos no permiten sostener. |
| 35.3–40.2 s | «Analizar no es solo calcular / sino comprender»: calculadora (68 %) → lupa que revela un foco: «lo que los datos revelan» | feliz → idea | Recuerda: analizar no es solo calcular, sino comprender lo que los datos revelan. |
| 40.2–44.2 s | Logo completo de GROUP CEA, «De los datos a las conclusiones.», botón «Escríbenos al WhatsApp · 997 489 442» y grupoceaperu.com; el búho, con birrete, dice «¡Síguenos!» | birrete | Sigue a Grupo CEA para aprender más. |

Cambios al texto para no pasar de 45 s: «correctamente registrados» → «bien registrados»; «utilizas» → «usas»; «antes de
comenzar el análisis» → «antes de analizar»; «el procedimiento de análisis de acuerdo con» → «el análisis según»; se
omitió «Según el estudio,»; «valores estadísticos: debes interpretarlos» → «valores: interprétalos»; «evitar» →
«evita»; y «Presta atención a estos pasos» → «Presta atención» (los tres pasos se ven en pantalla). Los datos de la hoja,
los porcentajes y el objetivo son ejemplos de relleno.

**Búho que habla (desde el video 4).** Cada una de las 13 expresiones tiene un parche del pico en el otro
estado (`assets/cea/buho/boca/`): con la boca abierta para las de pico cerrado (curioso, guiño, serio, pensativo,
confundido, preocupado, confiado, birrete) y cerrada para las que ya lo tienen abierto (feliz, sorprendido, emocionado,
idea, riendo). Las
variantes se generaron con IA a partir de cada PNG y `tools/buho_boca.py` las alinea con el original y recorta solo la
zona del pico con borde suave, así que el resto de la cara es idéntico y el pico se interpola sin «doble cara»
(`python tools/buho_boca.py abierta <nombres…>` o `cerrada <nombres…>`; crudos en `build/tmp/boca_raw/`).
`voiceCurves()` (en `buho.mjs`) calcula a partir de la locución, sin desfase, la apertura del pico por sílaba (unas 3,5
por segundo) y una intensidad muy suavizada para el balanceo. El balanceo ya no sigue la voz cruda (ahí estaban los
tirones de hasta 16 px por fotograma) y el «pop» de cambio de expresión es más leve (sin², 0,42 s): todo el movimiento
de la cabeza queda por debajo de 2 px por fotograma.

## GROUP CEA · «¿Cómo prepararte para sustentar tu tesis?» (44,5 s)

[`export/group-cea_sustentacion_44s_9x16.mp4`](export/group-cea_sustentacion_44s_9x16.mp4) — video 5, el último de la serie
(estilo visual del guion: diapositivas, cronómetro, checklist y preguntas del jurado). Guion de 60 s condensado a 44,5 s
(voz `voice-02` acelerada un 22 %). Cierra con los servicios de GROUP CEA y la llamada «¡Escríbenos!» en lugar de «¡Síguenos!».

| Tiempo | Escena | Búho | Locución |
|---|---|---|---|
| 0–6.6 s | Gancho: pantalla de proyección «PASO FINAL · SUSTENTACIÓN de tesis» junto a un cronómetro en cuenta regresiva (15:00) que tiembla con los signos de interrogación; «Con anticipación» (calendario ✓) calma el cronómetro y la pantalla recibe un ✓ dorado | preocupado → idea → confiado | ¿Se acerca tu sustentación y te preocupa no saber qué responder? Prepararte con anticipación marca la diferencia. |
| 6.6–15.3 s | Paso 1 · Domina tu investigación: Problema, Objetivos, Metodología y Resultados se iluminan en secuencia; cada bloque recibe su «¿Por qué?», que pasa a «Lo sé»; «Memorizar diapositivas» ✗ frente a «Comprender cada decisión» ✓ | feliz → curioso → pensativo → serio | Primero, repasa tu problema, objetivos, metodología y resultados. Comprende por qué tomaste cada decisión; no te limites a memorizar diapositivas. |
| 15.3–24.4 s | Paso 2 · Prepara tus diapositivas: una diapositiva saturada («Demasiado texto») se barre y queda limpia: «Resultados», 68 % satisfacción alta, palabras clave y un gráfico legible ✓; debajo, la secuencia Problema → Objetivos → Método → Resultados → Conclusiones con los hallazgos destacados ★ | confundido → emocionado → pensativo → guiño | Segundo, usa diapositivas claras, con poco texto y gráficos legibles. Organiza la presentación para explicar el proceso de investigación y destacar tus hallazgos. |
| 24.4–34.6 s | Paso 3 · Simula las preguntas: un jurado de tres pregunta por la metodología, los resultados, las limitaciones y las conclusiones; «Tu respuesta» se arma con Argumento + Evidencia → Conclusión ✓ y la barra «Tiempo establecido» termina en 14:20 / 15:00 ✓ | curioso → sorprendido → confiado | Tercero, practica preguntas sobre tu metodología, resultados, limitaciones y conclusiones. Ensaya respuestas claras, sustentadas en tu investigación y dentro del tiempo establecido. |
| 34.6–37.5 s | «La seguridad se construye con preparación y práctica»: checklist de sustentación con los tres pasos marcados y un escudo | feliz | La seguridad se construye con preparación y práctica. |
| 37.5–44.5 s | Logo completo de GROUP CEA, «Prepárate para tu sustentación con GROUP CEA.», servicios «Diapositivas» y «Simulacro de sustentación» (aparecen al nombrarlos), botón de WhatsApp 997 489 442 que late con «¡Escríbenos!» y grupoceaperu.com; el búho, con birrete, dice «¡Escríbenos!» | birrete | En Grupo CEA podemos orientarte para preparar tus diapositivas y practicar tu sustentación. ¡Escríbenos! |

Cambios al texto para no pasar de 45 s: «la sustentación de tu tesis» → «tu sustentación»; «puede marcar» → «marca»; «tus
objetivos, la metodología y tus principales resultados» → «objetivos, metodología y resultados»; «Debes comprender… no
limitarte a memorizar» → «Comprende… no te limites a memorizar»; «utiliza» → «usa»; «los hallazgos más importantes» →
«tus hallazgos»; «tu metodología, tus resultados, las limitaciones y las conclusiones» → «tu metodología, resultados,
limitaciones y conclusiones»; «tu propia investigación» → «tu investigación»; y «¡Escríbenos para conocer nuestros
servicios!» → «¡Escríbenos!» (los servicios se nombran en la frase anterior y el WhatsApp está en pantalla). Como el
cierre del contenido dura menos de 3 s, el quiebre musical usa un acorde Am más corto (marca `brk`).

## GROUP CEA · «¿Cómo formular el problema de tu tesis?» (40 s)

[`export/group-cea_problema_40s_9x16.mp4`](export/group-cea_problema_40s_9x16.mp4) — video 6 (guion de 25 s mejorado y
llevado a 40 s: un mismo ejemplo recorre los tres pasos —situación, pregunta y objetivo— y se suman el cierre y la
llamada de la serie). Ritmo más pausado que los videos 4 y 5: voz `voice-02` acelerada un 16 % y pausas de hasta 0,2 s.

| Tiempo | Escena | Búho | Locución |
|---|---|---|---|
| 0–4.6 s | Gancho: hoja en blanco «Mi tesis» y el título «Cómo formular el problema de investigación»; un «?» se transforma en lupa · 1 Identifica · 2 Formula · 3 Comprueba | confundido → idea → feliz | ¿No sabes cómo formular el problema de tu tesis? Sigue estos tres pasos. |
| 4.6–15.7 s | Paso 1 · Identifica el problema: la lupa recorre el panel «Empresa ABC · Atención al cliente» y resalta un DATO (quejas +30 % en 3 meses), una DIFICULTAD (25 min de espera) y un HECHO (clientes que no regresan), que convergen en la «Situación problemática» | curioso → sorprendido → serio | Primero, identifica una situación real que necesite ser estudiada, a partir de datos, dificultades o hechos concretos. Por ejemplo: en una empresa, aumentan las quejas de los clientes. |
| 15.7–24.8 s | Paso 2 · Formula la pregunta: la situación se convierte en «¿Cómo se relaciona la calidad del servicio con la satisfacción del cliente?»; ✓ Clara · ✓ Específica; «calidad del servicio» = Variable 1 y «satisfacción del cliente» = Variable 2 | pensativo → feliz → guiño | Segundo, convierte esa situación en una pregunta clara y específica. Por ejemplo: ¿cómo se relaciona la calidad del servicio con la satisfacción del cliente? |
| 24.8–32.1 s | Paso 3 · Comprueba la coherencia: la pregunta se conecta con el «Objetivo general» («Determinar la relación entre la calidad del servicio y la satisfacción del cliente»), que entra torcido y se alinea; «Responde» → «Coherentes ✓»; las mismas variables se resaltan con el mismo color (V1 · V2) en ambas tarjetas | serio → confiado | Tercero, verifica que tu objetivo general responda a esa pregunta y que ambos sean coherentes, con las mismas variables. |
| 32.1–35.5 s | «Un problema bien formulado orienta toda tu investigación»: brújula que se orienta al norte · Objetivos, Metodología, Resultados, Conclusiones | feliz → emocionado | Un problema bien formulado orienta toda tu investigación. |
| 35.5–40.4 s | Logo completo de GROUP CEA, «Tu tesis empieza con una buena pregunta.», botón de WhatsApp 997 489 442 y grupoceaperu.com; el búho, con birrete, dice «¡Síguenos!» | birrete | Sigue a Grupo CEA para aprender más sobre tu tesis. |

Mejoras al guion: el paso 1 dice de dónde sale el problema («a partir de datos, dificultades o hechos concretos») y
trae un ejemplo («en una empresa, aumentan las quejas de los clientes») que luego se convierte en la pregunta del
paso 2 y en el objetivo del paso 3; el paso 3 aclara qué significa la coherencia («con las mismas variables»); y se
agregan el cierre y la llamada de la serie. «Empresa ABC», «+30 %» y «25 min» son ejemplos de relleno.
`tools/plot_align.py` dibuja la energía de una locución con las marcas de `align_words.py` para corregirlas a mano.

## GROUP CEA · Portal del Cliente (opción 2 en laptop y en celular, opción 3 con el búho; 40 s)

Anuncio didáctico para publicitar el **Portal del Cliente** (`portal.grupoceaperu.com`): una app que mantiene al
tesista comunicado con su asesor y que tiene asistentes de IA. Usa las **pantallas reales del portal** (el frontend de
`../VIDEO_portal`, copia V0.14), no recreaciones, con el logo oficial y el fondo oficial del portal. El cliente eligió
la opción 2 (la primera versión con el búho se descartó), pidió además una versión con todo en el celular y luego una
tercera opción: esa misma vista en el celular, pero con el búho.

| Versión | Archivo | Duración | Estilo |
|---|---|---|---|
| Opción 2 · laptop | [`export/group-cea_portal-cliente_motion_40s_9x16.mp4`](export/group-cea_portal-cliente_motion_40s_9x16.mp4) | 40,3 s | Motion graphics: tipografía cinética, laptop + celular, acercamientos de cámara |
| Opción 2 · celular | [`export/group-cea_portal-cliente_celular_40s_9x16.mp4`](export/group-cea_portal-cliente_celular_40s_9x16.mp4) | 40,3 s | El portal a pantalla completa en un celular grande; la laptop solo como opción secundaria |
| Opción 3 · celular con el búho | [`export/group-cea_portal-cliente_celular-buho_40s_9x16.mp4`](export/group-cea_portal-cliente_celular-buho_40s_9x16.mp4) | 40,3 s | La versión celular presentada por el búho, que habla con la locución |

Narración (la misma en las tres): «Tu tesis avanza mejor cuando estás en contacto con tu asesor. Por eso,
GROUP CEA creó el Portal del Cliente: una app para seguir tu tesis paso a paso, junto a tu asesor. Chatea con tu asesor,
comparte tus archivos y recibe sus respuestas en el mismo hilo, desde tu celular o tu computadora. Sus asistentes de
inteligencia artificial te ayudan a mejorar tu redacción, transcribir audios y resumir cada conversación. Además, revisa
tu avance, la fecha de tu entrega, tus versiones, todo en un solo lugar. ¿Aún no tienes acceso? Contrata tu asesoría y
escríbenos al WhatsApp. GROUP CEA: tu asesor, siempre cerca.»

**Versión celular** (`src/projects/cea-portal-celular.mjs`): misma toma, cortes y ritmo que la versión laptop
(`EXPLICA_ALIAS` en `tools/audio_prep.py`), mismo gancho y mismo cierre. El celular ocupa el centro entre el título de
escena y los subtítulos, con barra de estado (hora, señal y batería) como app instalada y la cabecera del portal fija al
desplazar la página, como en el portal real. «Paso a paso» baja la página de Mi Expediente hasta la Ruta Académica y
«junto a tu asesor» hasta «Mi asesor asignado»; en Mensajes se resaltan el archivo adjunto, la respuesta del asesor y el
hilo de la conversación; en los asistentes de IA se toca «Mejorar con IA» (antes → después), «Transcribir audio/video» y
«Resumen con IA»; y al final la página baja hasta «Versiones entregadas y validadas». Con «o tu computadora» el celular
se hace a un lado y entra la laptop con el mismo chat: «También en tu computadora».

**Opción 3 · celular con el búho** (`src/projects/cea-portal-celular-buho.mjs`): reutiliza el storyboard de la versión
celular (`storyboardCelular()` con otra disposición y una capa extra) y la misma toma. El búho presenta desde la esquina
inferior izquierda, delante del borde del celular: mueve el pico con la locución, se balancea muy suave y cambia de
expresión de vez en cuando, con cambio seco y sin fundido (curioso, feliz, confiado, un guiño en «archivos», sorprendido
con la IA, idea en «mejorar», emocionado en «todo en un solo lugar»). En el cierre se pone el birrete y dice
«¡Escríbenos!». Para dejarle sitio, el celular se corre un poco a la derecha, las etiquetas que caían en su esquina
cambian de lugar y el lema final va a su derecha.

Sin cursos (pedido del cliente): se recortó «y tus cursos» de la toma, de silencio a silencio y sin regrabar
(`assets/audio/raw/portal_motion_sin_cursos.wav`).

Las tres tienen subtítulos sincronizados, la llamada para nuevos clientes (el portal no crea cuentas: el acceso
se da al contratar la asesoría) y el cierre con el logo oficial, el WhatsApp 997 489 442 y grupoceaperu.com. Las burbujas
del gancho tienen márgenes internos (`burbujaChat()` en `src/lib/cea/portal.mjs`: el ancho se ajusta al texto y la
altura deja aire arriba y abajo).

**Cómo se capturan las pantallas reales** (`tools/portal/`):

1. `node tools/portal/api_simulada.mjs` — API de ejemplo en `127.0.0.1:8000` (tesista, asesor, mensajes, resumen con
   IA, cursos; todo ficticio).
2. `cd ../VIDEO_portal && npm install && VITE_API_BASE_URL=http://127.0.0.1:8000 npx vite --config ../video/tools/portal/vite.capturas.config.mjs`
   — el portal tal cual, más dos arreglos **solo en memoria** (el repositorio del portal no se toca): en V0.14
   «Mi Expediente» llama a `useMemo` después de los `return` de carga y React falla al llegar los datos («Rendered more
   hooks than during the previous render»), y el panel «Borrador de mi avance» (Mejorar con IA + Transcribir) existe en
   el código pero no está montado en ninguna página, así que se agrega la ruta `/borrador` para filmarlo.
3. `node tools/portal/capturas.mjs [pantalla…]` — Chromium sin interfaz (`@sparticuz/chromium` + `puppeteer-core`,
   instalados una vez en `~/.cache/navegador`) captura 16 pantallas en celular (390 × 844 @3x) y escritorio
   (1440 × 900 @2x) → `assets/portal/*.jpg`, más la caja de cada elemento clave (`*.json`) para los focos del video.
   Sirve localmente Lato, Montserrat, Noto Color Emoji y el isotipo, que el portal pide a internet.

`src/lib/cea/portal.mjs` dibuja el celular (con barra de estado y cabecera fija opcionales) y la laptop con las
capturas, el foco (oscurece todo menos el elemento), el toque, el barrido de la IA, las burbujas del gancho, las
etiquetas y el cierre. Los datos de ejemplo (Valeria Rojas, Mg. Carlos Medina,
Universidad Andina del Pacífico, 68 %) son ficticios.

## GROUP CEA · Tutoriales del Portal (tesista y asesor; horizontal y vertical; 56 s)

Cuatro tutoriales que enseñan a usar el portal **desde el ingreso**, con las **pantallas reales** del frontend de
`../VIDEO_portal` (V0.14) y datos de ejemplo: uno desde la perspectiva de la **tesista** (Portal del Cliente) y otro desde
la del **asesor** (Portal del Asesor), cada uno en **horizontal 16:9 con la laptop** y en **vertical 9:16 con el
celular**. Solo voz (sin el búho), unos 60 s cada uno, lo principal de cada sección a ritmo ágil y sin la sección
«Cursos». La horizontal y la vertical de cada perfil comparten la locución y el guion visual.

| Video | Archivo | Duración |
|---|---|---|
| Tesista · horizontal (laptop) | [`export/group-cea_tutorial-portal-tesista_56s_16x9.mp4`](export/group-cea_tutorial-portal-tesista_56s_16x9.mp4) | 56,4 s |
| Tesista · vertical (celular) | [`export/group-cea_tutorial-portal-tesista_56s_9x16.mp4`](export/group-cea_tutorial-portal-tesista_56s_9x16.mp4) | 56,4 s |
| Asesor · horizontal (laptop) | [`export/group-cea_tutorial-portal-asesor_56s_16x9.mp4`](export/group-cea_tutorial-portal-asesor_56s_16x9.mp4) | 56,0 s |
| Asesor · vertical (celular) | [`export/group-cea_tutorial-portal-asesor_56s_9x16.mp4`](export/group-cea_tutorial-portal-asesor_56s_9x16.mp4) | 56,0 s |

Horizontales: 1920×1080; verticales: 1080×1920. Todos a 30 fps, H.264 High + AAC, −14 LUFS.

**Tesista** (voz es-MX, una toma): «Así funciona el Portal del Cliente de GROUP CEA. Entra al portal e inicia sesión con
tu correo y tu contraseña. En Mi Expediente ves el avance de tu tesis, los días que faltan para tu entrega, tu ruta
académica y a tu asesor. En Avances de mi Tesis lees cada versión que publica tu asesor, la descargas en Word o PDF y le
dejas observaciones. El Baúl de Archivos guarda todos tus documentos en un solo lugar. En Mis Pagos revisas tus cuotas y
adjuntas tu voucher. En Mensajes chateas con tu asesor, envías archivos y notas de voz, y con el Resumen Inteligente
repasas lo acordado. En Mi Cuenta cambias tu contraseña o vinculas tu cuenta de Google. Y con el buscador llegas a
cualquier sección. ¿Tienes dudas? Escríbenos al WhatsApp. GROUP CEA: tu asesor, siempre cerca.»

**Asesor**: «Así funciona el Portal del Asesor de GROUP CEA. Inicia sesión con tu correo y tu contraseña, y entrarás
directo a Mis Proyectos. Ahí ves a tus tesistas con su avance, su semáforo y sus mensajes sin leer; fíltralos o
búscalos al instante. Abre un proyecto para ver su ficha técnica, los avances publicados y los entregables. En el
Editor de Tesis redactas con normas APA 7: índice automático, referencias y comentarios. Cuando el avance esté listo,
publícalo y tu tesista lo verá en su portal. Además, organiza los hitos en el cronograma. En Mensajes atiendes a todos
tus tesistas desde una sola bandeja, y con el Resumen Inteligente repasas cada conversación. Y en Mi Cuenta actualizas
tu contraseña cuando quieras. GROUP CEA: expertos en tu crecimiento profesional.» (La frase de Mi Cuenta se grabó
aparte y se insertó en la pausa previa al cierre, de silencio a silencio.)

**Cómo está hecho** (`src/lib/cea/tutorial.mjs`): cada perfil tiene un solo guion (`tutorial-tesista.mjs`,
`tutorial-asesor.mjs`) escrito como una lista de **acciones** sincronizadas con las palabras de la locución (ir a una
pantalla, desplazar la página hasta un elemento, resaltarlo, pulsar, escribir, abrir el menú ☰, acercar la cámara,
etiquetas y ampliaciones), y el motor las dibuja según el formato:

- **Horizontal (laptop)**: columna de pasos a la izquierda (1 Ingreso … 7 Mi Cuenta) que marca el paso actual, cursor
  que se mueve y hace clic en los enlaces y botones reales, y cámara que se acerca a cada elemento que nombra la voz.
- **Vertical (celular)**: título «PASO n DE 7», toques con onda, el menú ☰ del portal que se abre en cada página para
  cambiar de sección, y etiquetas a los lados del teléfono. En el celular, la hoja A4 de la tesis y la tabla de cuotas
  son más anchas que la pantalla (así es el portal en V0.14): se muestran como una ampliación flotante de la misma
  captura, con el botón «Adjuntar voucher» resaltado. La bandeja del asesor en el celular deja el chat muy angosto: se
  resalta la lista de conversaciones.
- Comunes: escritura del correo y la contraseña (se descubre la captura con los campos llenos), cambio de pantalla con
  velo, modales que aparecen (Resumen Inteligente, buscador, Publicar versión), foco dorado, subtítulos sincronizados,
  apertura «TUTORIAL · Portal del …», cierre con el logo oficial y portal.grupoceaperu.com (más «¿Tienes dudas?» y el
  WhatsApp 997 489 442 en el de la tesista), música suave de GROUP CEA y efectos discretos (clics, tecleo, pops).

**Capturas** (`tools/portal/pantallas_tutorial.mjs` → `assets/portal/tut_*`, 50 pantallas con la caja de cada elemento
que el video señala): las toma `tools/portal/capturas.mjs` con la API simulada, que ahora tiene dos escenarios nuevos
según el token (`tut-tesista` y `tut-asesor`, datos en `tools/portal/datos_tutorial.mjs`: expediente, cuotas, chat con
nota de voz y adjuntos, visor de avances, cartera del asesor, documento APA 7 con referencias reales, comentarios,
versiones y cronograma). Los datos de los anuncios (token `demo`) no cambian. Las pantallas de los tutoriales se ven con
la hora de Lima, las hojas de la tesis con Tinos (métrica de Times New Roman, en `~/.cache/navegador`) y cada una empieza
sin datos guardados por la anterior. En el editor, el aviso «Hay un borrador guardado en este dispositivo…» (lo provoca
el modo desarrollo de React) se descarta con su propio botón, como lo haría el asesor.

## GROUP CEA · Curso «Aumenta tus ventas con inteligencia artificial» (promo, 44 s)

Promo dinámica en motion graphics del curso virtual de GROUP CEA para emprendedores, comerciantes y microempresarios
(15 de noviembre, con certificado de participación). Toma el estilo del flyer del curso: azul profundo con brillos
neón, mosaicos de vidrio, íconos amarillos con brillo (megáfono, WhatsApp, caja, calendario, chip de IA), títulos en
Montserrat Black cursiva (blanco + amarillo con contorno), botones amarillos y ondas doradas. Sin personas: todo es
animación. El guion se escribió a partir del temario de 10 sesiones y del texto del flyer.

| Video | Archivo | Duración |
|---|---|---|
| Promo del curso | [`export/group-cea_curso-ia-ventas_44s_9x16.mp4`](export/group-cea_curso-ia-ventas_44s_9x16.mp4) | 44,0 s |

Narración (una sola toma TTS, voz es-MX, acelerada a 1,16 y con pausas más cortas para llegar a 44 s): «¿Quieres crear
publicidad atractiva, atraer más clientes, organizar tus ventas y ahorrar tiempo? Lógralo con el curso: Aumenta tus
ventas con inteligencia artificial, de GROUP CEA. En diez sesiones aprenderás a crear anuncios y promociones que venden,
aunque no seas diseñador; a atender y vender más por WhatsApp; a ordenar tu inventario y descubrir qué productos se
venden más; a ahorrar horas con asistentes inteligentes, siempre con ética y supervisión humana. Y terminas con un plan
de siete días para transformar tu negocio. Si eres emprendedor, comerciante o microempresario, este curso es para ti.
Te esperamos este 15 de noviembre, en modalidad virtual y con certificado. ¡No te quedes atrás! Inscríbete ahora por
WhatsApp. GROUP CEA: impulsamos tu crecimiento empresarial.»

Escenas (`src/projects/cea-curso-ia.mjs`):

1. **Gancho**: los cuatro íconos del flyer entran en mosaicos de vidrio, uno por frase (publicidad atractiva, atraer
   más clientes, organizar tus ventas, ahorrar tiempo).
2. **El curso**: el chip de IA brilla con «Lógralo», entra la insignia «Curso» con un golpe de cámara y el título por
   líneas (INTELIGENCIA ARTIFICIAL en amarillo), con las barras que suben y «de GROUP CEA».
3. **Temario relámpago** (cinco escenas con barrido horizontal): «10 SESIONES» se convierte en una tira de 10
   casillas que se marcan según el tema. Anuncios y promociones (sesiones 1, 2 y 9): una publicación se arma sola con
   la varita de la IA. WhatsApp (5): chat con catálogo y «¡Pedido confirmado!». Inventario y más vendidos (6 y 7):
   registros caóticos que la IA escanea, ordena y convierte en ranking con corona. Asistentes, ética y datos (3, 8
   y 4): tareas que se marcan solas y escudo con «Uso responsable», «Protección de datos» y «Supervisión humana».
   Plan de 7 días (10): siete casillas con check y «¡Transforma tu negocio!».
4. **Para quién**: emprendedores, comerciantes y microempresarios → «¡Es para ti!».
5. **Datos del flyer**: 15 de noviembre · modalidad virtual · certificado de participación.
6. **Llamada y cierre**: «¡No te quedes atrás!», botón «¡INSCRÍBETE AHORA!» que una mano toca, WhatsApp 997 489 442 y
   tarjeta final con el logo oficial, «Impulsamos tu crecimiento empresarial», el WhatsApp y grupoceaperu.com.

`src/lib/cea/curso.mjs` tiene el sistema visual (fondo con trazas de circuito, partículas y ondas doradas; barra
superior con el sello «CURSO VIRTUAL»; mosaico de vidrio; titulares; botón y píldora amarillos; tira de sesiones; tarjeta
final) y los íconos vectoriales. Las marcas por palabra que el DTW ubicaba mal se corrigieron a mano con
`tools/plot_align.py` (`FIX['cea-curso-ia']` en `tools/explica_seg.py`, usando las sibilantes como referencia). En
`tools/audio_prep.py`, `EXPLICA_OPTS` acorta las pausas internas, la cola final y la separación entre las frases del
temario. La música es la de GROUP CEA con tres opciones nuevas que activa el storyboard: groove completo en el
temario (`full`), rellenos de caja en cada cambio de tema (`fills`) y un poco más de volumen (`musicGain`). Los
productos y cifras del inventario y del ranking son de ejemplo.

## GROUP CEA · Tesis 2 · serie «CEA EXPLICA» (5 tutoriales de 25 a 30 s)

Segunda serie para tesistas, con un diseño propio (`src/lib/cea/explica.mjs`) que sigue las indicaciones de producción:
azul marino `#0B2E59`, dorado `#C89B3C` y blanco; solo Montserrat; animación 2D sin personajes humanos (el búho es la
mascota de la marca); subtítulos sincronizados con la voz; música instrumental suave (sin palmas y con la percusión baja,
marca `soft` de `audio_mix.py`) por debajo de la narración, y efectos discretos.

- **Fondo con patrón distinto en cada video**: cuadrícula, puntos, diagonales, casillas de formulario y hexágonos, que se
  deslizan lento, con brillos difusos, arcos dorados en las esquinas y viñeta.
- **Barra superior** con el progreso del video, la marca GROUP CEA y el sello «CEA EXPLICA».
- **Títulos editoriales** alineados a la izquierda (antetítulo dorado + título blanco): son los «textos en pantalla» de
  cada escena.
- **Subtítulos** en una banda oscura sobre el búho: frases de hasta ~28 caracteres que se cortan en la puntuación; la
  palabra que se está diciendo se pinta de dorado (tiempos por palabra alineados con `align_words.py`).
- **Transición**: barrido diagonal azul con filos dorados; el cambio de escena ocurre cuando cubre toda la pantalla.
- **Cierre**: panel blanco con el logo oficial, la llamada animada y el contacto (WhatsApp 997 489 442 · grupoceaperu.com).

| Video | Archivo | Duración | Patrón | Llamada final |
|---|---|---|---|---|
| 1. Cómo formular el problema de tu tesis | [`export/group-cea-tesis2_problema_27s_9x16.mp4`](export/group-cea-tesis2_problema_27s_9x16.mp4) | 27,2 s | cuadrícula | Síguenos y guarda este video |
| 2. Objetivo general y objetivos específicos | [`export/group-cea-tesis2_objetivos_27s_9x16.mp4`](export/group-cea-tesis2_objetivos_27s_9x16.mp4) | 27,0 s | puntos | Síguenos para más videos |
| 3. ¿Qué responder si el jurado cuestiona tu metodología? | [`export/group-cea-tesis2_metodologia_27s_9x16.mp4`](export/group-cea-tesis2_metodologia_27s_9x16.mp4) | 26,5 s | diagonales | Comenta TESIS para más información |
| 4. Cómo saber si tu tesis necesita una encuesta | [`export/group-cea-tesis2_encuesta_28s_9x16.mp4`](export/group-cea-tesis2_encuesta_28s_9x16.mp4) | 27,7 s | casillas | Síguenos y guarda este video |
| 5. Cómo prepararte para responder al jurado | [`export/group-cea-tesis2_jurado_28s_9x16.mp4`](export/group-cea-tesis2_jurado_28s_9x16.mp4) | 27,9 s | hexágonos | Comenta TESIS para más información |

La narración es la de los guiones, palabra por palabra, más la llamada final pedida (síguenos y guarda / síguenos para
más videos / comenta TESIS). En el guion 1 la voz también lee la pregunta de ejemplo para llegar a 25 s.

Escenas:

1. **Problema** — documento «Mi tesis» en blanco y un «?» que se vuelve lupa (1 · 2 · 3) → la lupa recorre un informe y
   el resaltador marca DATO (quejas +30 %), DIFICULTAD (25 min de espera) y HECHO (1 de 4 clientes no regresa) → la
   situación se convierte en «¿Cómo se relaciona la calidad del servicio con la satisfacción del cliente?» (✓ clara,
   ✓ específica, variables 1 y 2) → pregunta y objetivo general entran desalineados, se conectan y encajan con guías de
   alineación: «Coherentes ✓».
2. **Objetivos** — «Objetivo general» VS «Objetivos específicos» → el objetivo de ejemplo con el verbo en infinitivo y
   una diana («propósito principal») → escalera OE1 Identificar · OE2 Medir · OE3 Establecer hasta el objetivo general →
   esquema Problema → Objetivo general ← OE1·OE2·OE3 con checks («Objetivos coherentes»).
3. **Jurado y metodología** — diapositiva de sustentación y tarjeta del jurado «¿Por qué elegiste esta metodología?» +
   «¡No improvises!» → triángulo Objetivos · Datos · Método alrededor de «Tu respuesta» → encuesta de satisfacción
   (★★★★☆, n = 120) → gráfico de resultados · «Enfoque cuantitativo» · «Datos numéricos» → diapositiva ordenada +
   lista «Comprende. Justifica. Responde.».
4. **Encuesta** — encuesta en un teléfono + «?» y la balanza Encuesta ⇄ Entrevista → formularios que se completan y
   alimentan un gráfico (opiniones · características · variables; «Encuesta: adecuada») → preguntas abiertas con
   respuestas largas y micrófono («Entrevista: apropiada») → objetivos, enfoque e información → instrumento → encuesta o
   entrevista.
5. **Responder al jurado** — presentación en pantalla y tarjeta «Preguntas del jurado» (1 Problema · 2 Metodología ·
   3 Práctica) → la tesis resalta «Formulación del problema» y «Justificación» + «¿Por qué es importante?» → tarjetas
   Metodología (justifica) y Resultados (explica) → cronómetro junto a la presentación y preguntas que pasan a ✓
   (simulacro, voz alta, mejorar) → «¡Más claridad!».

Producción del audio: cada video se graba en **una sola toma TTS** (todas las escenas + la llamada) y
`tools/explica_seg.py` la divide en escenas (cortes en las pausas, marcas de todas las palabras y texto de subtítulos)
→ `tools/explica/<proyecto>.json`, que `audio_prep.py` lee para los proyectos `cea2-*`. Los datos de los ejemplos
(+30 %, 25 min, 120 clientes, 68 %) son de relleno.

## GROUP CEA · serie «EL JURADO PREGUNTA: ¿QUÉ RESPONDERÍAS?» (10 videos de 25 a 30 s · pestaña «Videos 11/11/2026»)

Diez videos verticales con **el búho** para preparar las preguntas típicas de la sustentación. Usan el sistema visual de
«CEA EXPLICA» (azul marino `#0B2E59`, dorado `#C89B3C` y blanco, Montserrat, fondos con patrón, barrido diagonal) con
piezas propias de la serie (`src/lib/cea/jurado.mjs`); las escenas de cada guion están en
`src/lib/cea/jurado-guiones.mjs`. La narración es la de los guiones del cliente **palabra por palabra** (voz `voice-02`).

Estructura de cada video (los tiempos salen de las marcas de cada palabra, así cada cambio visual cae con la voz):

1. **Gancho** — antetítulo con el tema, titular corto (¡CUIDADO!, ¿OBJETIVO O APORTE?…) y la animación del guion.
2. **Pregunta del jurado** — la pregunta en grande, palabra por palabra, dentro del marco que pide el guion (micrófono y
   globo, monitor, proyector, diapositiva, fondo azul o azul marino, mesa del jurado sin personas —presidente, secretario
   y vocal— o el cuestionario); mientras la voz dice «El jurado te pregunta:» el marco «escribe» (tres puntos). Termina
   con el sello de la serie **«¿Qué responderías?»** en una pausa de 1 s.
3. **Respuesta modelo** — ilustración que cambia cada 2–3 s con las palabras clave y, debajo, la tarjeta «PUEDES
   RESPONDER»: la respuesta se escribe al ritmo de la locución y las palabras clave se subrayan con marcador dorado.
   La tarjeta siempre avisa **«Ejemplo ilustrativo · adáptalo a tu tesis»**, y las cifras llevan además su rótulo
   («DATOS ILUSTRATIVOS» en 200/132, «DATO ILUSTRATIVO» en el 70 %, «EJEMPLO ILUSTRATIVO» en el ejemplo
   correlacional). En el video 7 la condición «Si utilizaste juicio de expertos» aparece como etiqueta de la tarjeta.
4. **Consejo** — las palabras clave del guion se iluminan cuando la voz las nombra.
5. **Cierre** (solo texto, como en el guion) — el logo oficial se arma por bandas, «Prepárate para responder con
   seguridad.», el sello **CEA EXPLICA**, WhatsApp 997 489 442 y grupoceaperu.com; el búho se pone el birrete.

El búho habla con la voz (pico), se balancea suave y cambia de expresión de vez en cuando con cambio seco (sorprendido o
preocupado en el gancho, pensativo con la pregunta, «idea» al responder, guiño o confiado en el consejo). Subtítulos
sincronizados en el gancho y el consejo; en la pregunta y la respuesta el texto grande ya va con la voz. Música
instrumental suave (`soft`): intro tensa con el gancho y la pregunta, el groove entra con «Puedes responder», quiebre en
el consejo y acorde final con el logo.

| Video | Archivo | Duración | Marco de la pregunta | Fondo |
|---|---|---|---|---|
| 1. ¿Por qué elegiste este tema? | [`export/group-cea_jurado-01_por-que-elegiste-este-tema_29s_9x16.mp4`](export/group-cea_jurado-01_por-que-elegiste-este-tema_29s_9x16.mp4) | 28,7 s | micrófono y globo | signos «?» |
| 2. ¿Cuál es el aporte de tu investigación? | [`export/group-cea_jurado-02_aporte-de-tu-investigacion_27s_9x16.mp4`](export/group-cea_jurado-02_aporte-de-tu-investigacion_27s_9x16.mp4) | 26,7 s | monitor | ondas |
| 3. ¿Por qué elegiste ese tipo de investigación? | [`export/group-cea_jurado-03_tipo-de-investigacion_27s_9x16.mp4`](export/group-cea_jurado-03_tipo-de-investigacion_27s_9x16.mp4) | 26,5 s | diapositiva | puntos |
| 4. ¿Por qué elegiste el enfoque cuantitativo? | [`export/group-cea_jurado-04_enfoque-cuantitativo_26s_9x16.mp4`](export/group-cea_jurado-04_enfoque-cuantitativo_26s_9x16.mp4) | 26,2 s | fondo azul | diagonales |
| 5. ¿Cómo determinaste tu población y muestra? | [`export/group-cea_jurado-05_poblacion-y-muestra_28s_9x16.mp4`](export/group-cea_jurado-05_poblacion-y-muestra_28s_9x16.mp4) | 27,9 s | proyector | hexágonos |
| 6. ¿Qué técnica e instrumento utilizaste? | [`export/group-cea_jurado-06_tecnica-e-instrumento_27s_9x16.mp4`](export/group-cea_jurado-06_tecnica-e-instrumento_27s_9x16.mp4) | 26,9 s | mesa del jurado | signos «?» |
| 7. ¿Cómo validaste tu instrumento? | [`export/group-cea_jurado-07_validacion-del-instrumento_27s_9x16.mp4`](export/group-cea_jurado-07_validacion-del-instrumento_27s_9x16.mp4) | 27,2 s | cuestionario | ondas |
| 8. ¿Qué significan los resultados de tu investigación? | [`export/group-cea_jurado-08_resultados_27s_9x16.mp4`](export/group-cea_jurado-08_resultados_27s_9x16.mp4) | 27,1 s | monitor | cuadrícula |
| 9. ¿Cuáles fueron las limitaciones de tu investigación? | [`export/group-cea_jurado-09_limitaciones_27s_9x16.mp4`](export/group-cea_jurado-09_limitaciones_27s_9x16.mp4) | 27,4 s | mesa del jurado | casillas |
| 10. ¿Qué mejorarías si volvieras a realizar tu investigación? | [`export/group-cea_jurado-10_que-mejorarias_27s_9x16.mp4`](export/group-cea_jurado-10_que-mejorarias_27s_9x16.mp4) | 26,8 s | fondo azul marino | hexágonos |

**Los 10 en un ZIP:** [`export/group-cea_el-jurado-pregunta_10-videos_11-11-2026.zip`](export/group-cea_el-jurado-pregunta_10-videos_11-11-2026.zip) (97 MB, sin comprimir: los mismos MP4 en la carpeta `GROUP-CEA_El-jurado-pregunta_11-11-2026/`).

Animaciones del guion: tesis con sello rojo «?» y globo sin palabras (1); objetivo ≠ aporte junto a un «?» gigante (2);
descriptiva/correlacional/explicativa con selector y lupa del jurado (3); la encuesta se vuelve números y gráfico y
«¿Porque sí?» queda tachado (4); la multitud se reduce a la muestra (5); encuesta y cuestionario se intercambian (6);
el cuestionario recibe el sello «APROBADO» (7); el gráfico se vuelve un «?» (8); la investigación choca con una barrera
(9); la tesis terminada se rebobina y aparece la mejora (10). Respuestas: Problemática → Importancia → Aporte (1);
documento, dispersión y palabras clave (2); calidad del servicio — relación — satisfacción del cliente (3); encuesta →
base de datos → gráfico (4); 200 puntos de los que 132 se vuelven dorados (5); encuesta (técnica) → cuestionario
(instrumento) (6); expertos → claridad, pertinencia y coherencia (7); barras con el 70 % resaltado (8); calendario de
horarios no disponibles → coordinados (9); cronograma que se ordena y da más tiempo al análisis (10). Consejos: palabras
iluminadas, técnica = procedimiento / instrumento = herramienta (6) y los sellos validez ≠ confiabilidad con su
pregunta guía (7).

Producción del audio: las 10 locuciones se grabaron **de a dos videos por toma** (`build/tts/jurado_par_01-02.wav` …,
fuera del repo) y `tools/jurado_tomas.py` las separa en el silencio entre ambos → `assets/audio/raw/jurado_01.wav` …
`jurado_10.wav`. Luego `tools/explica_seg.py cea-jurado-01 …` alinea cada video y lo divide en escenas (los textos están
en `JURADO`); las cifras se dicen en palabras («doscientos», «ciento treinta y dos», «setenta por ciento») y los
subtítulos y la tarjeta las muestran en números (`cifras()`: 200, 132, 70 %). `audio_prep.py` acelera cada voz entre 0 y
10 % (`JURADO_TEMPO`) para que todos queden entre 25 y 30 s, con 1 s antes y 1 s después de la respuesta (la tarjeta
completa queda a la vista, con un destello dorado y ✓) y 3 s de cierre sin voz.

## GROUP CEA · App del Portal: «Instala la app» y «Notificaciones» (2 tutoriales verticales de ~45 s)

Dos tutoriales 9:16, solo con voz (`voice-02`), hechos con el portal tal como está en producción (`VIDEO_portal`
V0.28): las pantallas del portal son **capturas reales** (`tools/portal/pantallas_app.mjs` → `assets/portal/tut_n_*`) y las
de Android (descarga, instalación, permisos, notificaciones) se dibujan por código, genéricas y sin logos de terceros
(`src/lib/cea/android.mjs`; la única marca es el ícono oficial de la app).

| Video | Archivo | Duración |
|---|---|---|
| Cómo instalar la app del Portal (APK) | `export/group-cea_app-portal-instalar-apk_45s_9x16.mp4` | 44,7 s |
| Notificaciones del Portal para clientes y asesores | `export/group-cea_app-portal-notificaciones_46s_9x16.mp4` | 45,6 s |

**Instala la app** (`cea-app-instalar`): descarga con el **código QR** —es real y se lee desde el video: lleva a
`media.grupoceaperu.com/apk/GROUP-CEA-Portal-v1.3-release.apk` (`tools/qr.py` → `assets/cea/qr_apk.json`)— **o con el
enlace que GROUP CEA le envía a cada cliente**; «Permitir de esta fuente» e «Instalar»; la app arranca, ingreso con correo y
contraseña; permiso de notificaciones de Android → «Este dispositivo está vinculado» → aviso con la app cerrada; aviso
«Hay una versión nueva disponible» → «Actualizar». Cierre con el QR, «o abre el enlace que te enviamos» y el WhatsApp.

**Notificaciones** (`cea-app-notificaciones`): en la app se vinculan solas; en el navegador, «Activar» en el aviso
«Entérate al instante» (permiso de Chrome) o en Mi Cuenta → «Activadas en este dispositivo». El **cliente** recibe aviso
cuando su asesor le escribe, publica un avance o se registra su pago; al **asesor** solo le llegan avisos cuando su
tesista **le escribe o le deja un comentario** (nada de pagos: indicación del cliente, aunque el README del portal
mencione el voucher; la frase del asesor se grabó aparte y se empalmó en la toma). Tocar la notificación abre el chat en ese mensaje; «Enviar prueba» y cómo volver a
permitirlas si se bloquearon (texto real del portal). Los textos de las notificaciones son de ejemplo (el de prueba usa
los textos por defecto de `sw.js`: «Portal CEA · Tienes una novedad en tu portal.»).

Capturas: `capturas.mjs` acepta `inyectar` (guion antes de cargar el portal) para simular el puente nativo de la APK
(`window.PortalNativo`: versión 1.2 o 1.3 y token FCM de ejemplo) o el permiso y la suscripción Web Push del navegador.

```bash
node tools/portal/api_simulada.mjs                       # API de ejemplo en :8000
cd ../VIDEO_portal && npm ci && VITE_API_BASE_URL=http://127.0.0.1:8000 npx vite --config ../video/tools/portal/vite.capturas.config.mjs
node tools/portal/capturas.mjs 'tut_n_*'                 # 12 pantallas del celular
PYTHON=python3 npm run build:cea-app-instalar            # y build:cea-app-notificaciones
```

## GROUP CEA · «EL JURADO PREGUNTA – NIVEL 3» (tercera tanda: diálogos con varias voces y gancho tipo meme · los 10 videos)

A partir del video viral del Nivel 2 (el 1, con más de 60 mil vistas) y de su reporte
(`guiones_tanda3/Reporte_analisis_video_viral_CEA_Group.pdf`), con los guiones de
`guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf`. El cliente pidió exagerar el gancho «tipo meme», más drama
y los mismos personajes; para los videos 3 a 10, además, **variar las aperturas** («CUIDADO TESIS», «… LA TESIS,
PERO…», «CUIDADO CUANDO SUSTENTES»… muy juicy, con textos más largos) y **más elementos gráficos vectoriales o 3D**.
Después pidió **no usar «jalar»**: en su lugar, «desaprobar» (videos 6 y 7), y **rehacer la apertura del 2** para que no
se pareciera a la del 1 (ahora, el fantasma). Instrucciones: `INSTRUCCIONES_NIVEL3.md`.

**Los 10 en ZIP** (en `export/`, también en la rama): `group-cea_el-jurado-pregunta_nivel-3_videos-01-a-05.zip` y
`group-cea_el-jurado-pregunta_nivel-3_videos-06-a-10.zip` (~97 MB cada uno: GitHub no acepta archivos de más de 100 MB).
Los dos traen la carpeta `GROUP-CEA_El-jurado-pregunta_Nivel-3/`, así que al descomprimirlos quedan los 10 juntos. Los
arma la vista previa (botones «Videos 1 a 5 (ZIP)» y «Videos 6 a 10 (ZIP)») y se rehacen solos si cambia algún video.

| # | Video | Apertura | Archivo (`export/`) | Duración |
|---|---|---|---|---|
| 1 | ¿Por qué delimitaste tu investigación en ese lugar y no en otro? | cinta «¡ATENCIÓN!» | `group-cea_jurado3-01_delimitacion-del-lugar_41s_9x16.mp4` | 41 s |
| 2 | ¿Cómo sabe que su problema de investigación realmente existe? | fantasma «ALERTA PARANORMAL: ¿TU PROBLEMA EXISTE… O ES UN FANTASMA?» | `group-cea_jurado3-02_realidad-problematica_42s_9x16.mp4` | 42 s |
| 3 | ¿Por qué su investigación no tiene hipótesis? | letrero de piso mojado «¡CUIDADO! TESIS SIN HIPÓTESIS» | `group-cea_jurado3-03_hipotesis-segun-el-enfoque_44s_9x16.mp4` | 44 s |
| 4 | ¿Cómo convirtió sus variables en algo que se puede medir? | ventanas de error «¡CUIDADO CUANDO SUSTENTES!» | `group-cea_jurado3-04_operacionalizacion-de-variables_37s_9x16.mp4` | 37 s |
| 5 | ¿Cómo demuestra que su instrumento realmente mide lo que debe medir? | noticiero «SI EL JURADO TE PREGUNTA ESTO… NO RESPONDAS ASÍ» | `group-cea_jurado3-05_validez-del-instrumento_40s_9x16.mp4` | 40 s |
| 6 | ¿Por qué utilizó esa prueba estadística y no otra? | «STORYTIME: DESAPROBÉ LA TESIS, PERO…» con sello DESAPROBADO | `group-cea_jurado3-06_prueba-estadistica_37s_9x16.mp4` | 37 s |
| 7 | ¿Qué hizo para proteger la información de sus participantes? | bomba «¡POR ESTA RESPUESTA TE PUEDEN DESAPROBAR!» | `group-cea_jurado3-07_etica-y-participantes_40s_9x16.mp4` | 40 s |
| 8 | ¿Qué haría si otro investigador obtiene resultados diferentes a los suyos? | ratonera «¡CUIDADO, TESISTA! ESTA PREGUNTA TIENE TRAMPA» | `group-cea_jurado3-08_resultados-diferentes_44s_9x16.mp4` | 44 s |
| 9 | ¿Cuál es el verdadero aporte de su investigación? | concurso «LA PREGUNTA DEL MILLÓN» | `group-cea_jurado3-09_aporte-de-la-investigacion_43s_9x16.mp4` | 43 s |
| 10 | ¿Cuál es la mayor limitación de su investigación? | señal de prohibido «NUNCA DIGAS ESTO EN TU SUSTENTACIÓN» | `group-cea_jurado3-10_limitaciones-del-estudio_44s_9x16.mp4` | 44 s |

- **Diálogo con voces distintas:** presidente `voice-03`, secretaria `voice-04`, vocal `voice-06`, tesista `voice-05` y el
  búho `voice-02`. Se graba una toma por personaje con las líneas de varios videos seguidas y `tools/cortar_tomas.py`
  la corta por video en la pausa más larga antes de la primera palabra de cada uno
  (`assets/audio/raw/jurado3_NN_<personaje>.wav`). `tools/explica_seg.py` (`JURADO3`, `build3`) reparte cada toma en sus
  líneas y `tools/audio_prep.py` las ubica con pausas dramáticas (`JURADO3_OPTS`) y arma una pista de voz por hablante:
  cada boca se mueve solo con su voz (el pico del búho con la suya, `G.vozBuho`).
- **Los mismos personajes del video viral:** el tesista del video 1 y el jurado secretaria · presidente · vocal.
- **Formato fijo** (`src/lib/cea/jurado3/plantilla.mjs`, 10 tomas): **apertura** (escena `s0_alerta`, completa en el primer
  fotograma: la cinta de precaución en el 1; del 2 al 10, una distinta por video, ver la tabla) → pregunta con zoom
  dramático en escalones → ¡DUUUN! y el tesista en pánico (manos a la cara, «!?», «?» 3D, texto de meme) → respuesta
  floja, chicharra y sello «ASÍ NO» frente al jurado (grillos o remate) → el búho congela el tiempo («PAUSA», «¡ALTO!»)
  y explica con tarjetas, ilustraciones y piezas 3D → rebobinado VHS → «ASÍ SÍ SE RESPONDE» con las claves en tarjetas
  y «Respuesta orientativa…» → el jurado aprueba («ASÍ SÍ») → lección en meme de dos filas («esto no / esto sí» con el
  búho) → llamado a la acción y tarjeta de marca. Efectos en `src/lib/cea/jurado3/drama.mjs`; fichas `v01.mjs` … `v10.mjs`;
  piezas 3D `src/tres/jurado3/`.
- **Aperturas** (`src/lib/cea/jurado3/aperturas.mjs`, `V.intro = { estilo, lineas, … }`): cinta, fantasma, piso, error,
  noticia, desaprobado, bomba, trampa, millon y prohibido, con texto 3D extruido (`texto3D`), golpe con la voz y salida rápida antes de
  la pregunta; cada estilo trae sus efectos (`sfxApertura`). `node tools/banco_aperturas.mjs` dibuja una apertura sola
  para revisarla sin audio.
- **Ilustraciones vectoriales** (`src/lib/cea/jurado3/graficos.mjs`, tarjetas de tipo `ilustracion`): documentos
  cuantitativo/cualitativo, escalera de bloques 3D, tres expertos, computadora con la salida del software, distribución
  de los datos, consentimiento informado, dos contextos (ciudad y campo) e institución. **Piezas 3D** (three.js) en la pausa
  y en la respuesta (`V.piezaAlto`, `V.piezaG`): barras que crecen, candado que se cierra, foco que se enciende, lupa y
  advertencia.
- **Control antes de renderizar:** `node tools/validar_jurado3.mjs NN …` comprueba los momentos de la ficha, cuánto se ve
  el «¡ALTO!», los subtítulos tal como se dibujan (trozos y renglones: aviso si un renglón pasa de 950 px, error si pasa
  de 1040 px) y el ancho del lema del cierre.
- **Audio:** música `build_music_jurado3` (suspenso con «dun… dun… ¡DUUUN!», silencio en el remate, colchón congelado en la
  pausa, groove luminoso en Fa con la respuesta correcta, resolución con el logo) y efectos sintetizados: sirena de la
  alerta, «uuuh» de fantasma, TV que se apaga, cortina de noticiero, mecha, ratonera, fanfarria de concurso, golpe grave, chicharra, grillos,
  rayón de disco, rebobinado, pausa, latidos, silbato, «¡ding!» y error.
- Los golpes se concentran en esos momentos; entre ellos la imagen queda quieta y legible (el cliente rechazó antes los
  pulsos constantes).

## GROUP CEA · «EL JURADO PREGUNTA – NIVEL 2» (personas 2D + pocas piezas 3D · los 10 videos)

Serie nueva con el estilo de `EJEMPLO_NUEVO.mp4` y las pautas de `INSTRUCIONES_NUEVAS.pdf` (mejoradas en
`INSTRUCCIONES_NIVEL2_MEJORADAS.md`). Los 10 videos (1080×1920, 30 fps, **45 s como máximo**, como pidió el cliente),
cada uno con **personas distintas** (otro tesista y otra combinación de jurado) y **ritmo tranquilo** desde el video 2
(sin golpes de zoom, rebotes ni pulsos rápidos):

| # | Video | Archivo (`export/`) | Duración |
|---|---|---|---|
| 1 | ¿En qué teorías se sustenta tu investigación? | `group-cea_jurado2-01_teorias-de-tu-investigacion_45s_9x16.mp4` | 45 s |
| 2 | ¿Cuál es la diferencia entre tu hipótesis general y las específicas? | `group-cea_jurado2-02_hipotesis-general-y-especificas_43s_9x16.mp4` | 43 s |
| 3 | ¿Cómo operacionalizaste tus variables? | `group-cea_jurado2-03_operacionalizacion-de-variables_42s_9x16.mp4` | 42 s |
| 4 | ¿Qué criterios utilizaste para seleccionar a tus participantes? | `group-cea_jurado2-04_criterios-de-seleccion_45s_9x16.mp4` | 45 s |
| 5 | ¿Cómo garantizaste la ética en tu investigación? | `group-cea_jurado2-05_etica-en-la-investigacion_45s_9x16.mp4` | 45 s |
| 6 | ¿Por qué utilizaste esa prueba estadística? | `group-cea_jurado2-06_prueba-estadistica_41s_9x16.mp4` | 41 s |
| 7 | ¿Qué significa el valor p en tus resultados? | `group-cea_jurado2-07_valor-p_45s_9x16.mp4` | 45 s |
| 8 | ¿Por qué tus resultados son diferentes a los de otros autores? | `group-cea_jurado2-08_resultados-diferentes-a-otros-autores_45s_9x16.mp4` | 45 s |
| 9 | ¿Por qué tus conclusiones deben responder a tus objetivos? | `group-cea_jurado2-09_conclusiones-y-objetivos_44s_9x16.mp4` | 44 s |
| 10 | ¿Hasta dónde puedes generalizar los resultados de tu investigación? | `group-cea_jurado2-10_generalizar-resultados_45s_9x16.mp4` | 45 s |

Los videos 1 y 2 tienen tomas escritas a mano (`v01.mjs`, `v02.mjs`); los videos 3 a 10 salen de una **plantilla**
(`src/lib/cea/jurado2/plantilla.mjs`) con una ficha corta por video (`vNN.mjs`).

**Versión híbrida (la actual).** A pedido del cliente, las escenas son **2D con personas que interactúan** (el jurado
de tres y el tesista, como en el video de referencia) y **solo algunos elementos van en 3D**. El búho es **el de
imágenes** de siempre (`src/lib/cea/buho.mjs`: 13 expresiones en PNG con cambio seco y pico que habla con la voz):
narra desde su podio y además entra a la escena. Cada fotograma:

1. `src/lib/cea/jurado2/v01.mjs` decide la toma, su cámara 2D, dónde va cada pieza 3D y dónde está el búho;
2. Chromium sin pantalla (`src/lib/tres.mjs` + `src/tres/capas.html` / `capas.js`) dibuja con **three.js** solo esas
   piezas, cada una en su rectángulo y con **fondo transparente** (WebP con alfa);
3. Node dibuja la escena 2D, compone cada pieza 3D en su capa (detrás o delante de las personas), aplica el desenfoque
   de movimiento de los barridos, pone el búho encima (con su podio 2D cuando está en una esquina) y, al final, los
   textos (`src/lib/cea/jurado2.mjs`).

- `src/lib/cea/personas.mjs` — **personas vectoriales** (bustos con degradados suaves y cabeza grande). Cada video
  usa personas distintas: en el 1, tesista, presidente (canas, lentes, bigote), secretaria (moño, saco guinda) y vocal
  (barba, suéter gris); en el 2, la tesista (coleta alta, saco camel; en casa, suéter lila), la presidenta (melena
  canosa, lentes color vino), el secretario (pelo rizado, saco oliva) y el vocal (calvo con canas, bigote blanco). Peinados:
  corto, canoso, moño, barba, coleta, melena, rizado y calvo, todos también de espaldas; pestañas y cejas por ficha. Ojos con brillo que
  miran a un punto, cejas, bocas (neutra, sonrisa, amplia, «o», preocupada) y boca que habla; brazos por codo y muñeca
  con 19 poses (manos en la mesa, escribir, levantar la mano, índice arriba, mano al mentón, acomodarse los lentes,
  señalar, pulgar arriba, aplaudir, brazos cruzados…), gota de sudor y vista **de espaldas**. `actor()` arma la
  actuación por claves y le da vida propia: respira, se balancea, parpadea, asiente, niega, anota, aplaude y habla.
- `src/lib/cea/jurado2/escenas.mjs` — escenografía 2D: sala de sustentación (pared con listones, letrero iluminado,
  focos, piso), mesa del jurado con placas, micrófonos, vasos y papeles, pantalla de proyección, atril, cuarto del
  tesista de noche (ventana con luna y ciudad, repisa, escritorio, laptop, lámpara, libros, taza con vapor); polvo
  dorado, trazos de luz, viñeta y destello.
- `src/lib/cea/jurado2/rodaje.mjs` — tomas con cámara 2D (acercamientos, paneos), transiciones (barrido con desenfoque
  de movimiento, zoom que se zambulle en un objeto con destello, corte) y la **ruta del búho**: en una esquina con su
  podio o anclado dentro de una toma (sin podio), saltando en arco de un lugar a otro.
- `src/lib/cea/jurado2/v01.mjs` — las 13 tomas del video 1, sincronizadas con las marcas de cada palabra: el jurado
  reacciona al «¡Cuidado!» (señal «!» 3D; el presidente se acomoda los lentes, el vocal se cruza de brazos, la
  secretaria anota) y el libro 3D TEORÍAS sube sobre la mesa → zoom al libro: de noche, el tesista estudia y el búho
  salta a la pila de libros de su escritorio y le muestra la tesis 3D, que se abre en el Capítulo II → el tesista
  expone (las citas sueltas se tachan; TEORÍA respalda VARIABLE) con el búho sobre el atril → el presidente pregunta con el «?» 3D y el tesista
  piensa → responde mientras el jurado asiente y anota (escudo 3D «respaldo conceptual», lupa sobre la problemática) →
  el vocal levanta la mano: dos autores y el «?» → se elige el AUTOR A (pertinencia, relevancia) y el presidente aprueba
  con el pulgar → el jurado aplaude, marcador 3D «Guarda este video» y cierre.
- `src/tres/jurado2/v01.js` — las 6 piezas 3D del video (señal «!», libro TEORÍAS, tesis que se abre, «?», escudo,
  marcador), cada una con su cámara.
- `src/lib/cea/jurado2/v02.mjs` — las 15 tomas del video 2: dos documentos 3D se cruzan los títulos (alarma roja suave,
  sello «¡ERROR!», la tesista se agarra la cara) → los focos de la sala se encienden con «jurado», la presidenta levanta
  el índice y aparece el «?» 3D → de noche caen los recuadros HIPÓTESIS GENERAL vs HIPÓTESIS ESPECÍFICAS («VS») y se
  enciende la bombilla 3D sobre la tesista, con el búho en los libros → en la pantalla, PROBLEMA GENERAL ⛓ HIPÓTESIS
  GENERAL, que se divide en HE1–HE3 por ramas de luz, cada una encadenada a su problema específico (PE1–PE3) → la
  presidenta pregunta y se ilumina la general mientras la tesista piensa → respuesta 1: dos fichas «?» unidas por un arco
  («RELACIÓN SIGNIFICATIVA») que se voltean: CALIDAD DEL SERVICIO ↔ SATISFACCIÓN DEL CLIENTE → el vocal pregunta y la
  general se divide en dos ramas → respuesta 2: la variable se divide en DIMENSIÓN 1 y 2, cada una con su arco hacia la
  otra variable (HE1, HE2) y su eslabón con el problema específico (vistos) → la presidenta aprueba con el pulgar → el
  jurado aplaude, GENERAL y ESPECÍFICAS golpean la pantalla, un poco de confeti y cierre («Sigue aprendiendo»).
- `src/tres/jurado2/v02.js` — las 6 piezas 3D del video 2 (documentos, bombilla, árbol de hipótesis, hipótesis general,
  «?», relaciones entre variables y dimensiones); exporta `ENCUADRE` para que Node ubique los efectos 2D sobre los nodos.
- `src/lib/cea/jurado2/efectos.mjs` — el «jugo» (desde el video 2), todo determinista: golpes de zoom y temblores de
  cámara (`conJugo`; el temblor va en `sx`/`sy` y no dispara el desenfoque de los barridos), ráfagas de impacto,
  chispas, brillitos, confeti, ondas de choque, barridos de luz, rayos giratorios, líneas de foco, destello, palabras que
  golpean con resaltador, sello que cae, insignia «VS», eslabones que se cierran y vistos que saltan. El cliente lo vio
  exagerado («muchos pulsos muy rápido»), así que desde entonces todo va con **ritmo tranquilo**: sin golpes de zoom ni
  temblores, sin rebotes ni pulsos, sin anillos, ráfagas, chispas, destellos ni líneas que titilan; las entradas son
  deslizamientos suaves (`src/lib/cea/jurado2/calma.mjs`: `entra`, `aparece`, `realce`, `enciende`) y el confeti, poco y
  solo en el cierre. Las **transiciones** también van tranquilas (`crearRodaje(tomas, { calma: true })` en
  `rodaje.mjs`): el barrido rápido pasa a un **deslizamiento** de ~0,9 s con curva suave y la mitad de desenfoque, el
  zoom con destello blanco pasa a un **fundido a azul marino** con un acercamiento leve, los cortes quedan limpios y el
  búho aterriza sin aro dorado. El video 1 conserva sus transiciones.
- **Plantilla de los videos 3 a 10** (`src/lib/cea/jurado2/plantilla.mjs`): los 8 tiempos del PDF en 12 tomas (gancho en
  el escenario, el jurado en la sala, la intro de noche con la bombilla, la pantalla con la información, primer plano de
  quien pregunta, el tesista que piensa, la pantalla alta de la respuesta, la segunda pregunta, la segunda respuesta, el
  jurado que aprueba y el cierre con palabras clave y aplausos), con el reparto, los gestos de cada persona, la ruta del
  búho, las piezas 3D y `crearProyecto()` (claves, lema, marcas de la música, caras y gestos del búho y efectos de sonido).
  Cada video es una **ficha** `src/lib/cea/jurado2/vNN.mjs`: reparto, cortes y momentos por palabra («palabra+0.2»,
  «s3:palabra»), sus piezas 3D y sus visuales por tiempo como **listas de elementos** (`src/lib/cea/jurado2/elementos.mjs`:
  tarjeta, píldora, flecha, visto, cruz, siluetas de participantes con las que salen del grupo o se destacan, círculo,
  tabla, barras, curva, dispersión, línea de referencia, valor grande, documento con firma y sello, base de datos con
  candado y filas codificadas, candado, alerta, lupa, eslabón y sello). Piezas 3D: `src/tres/jurado2/comun.js` (el «?»,
  la bombilla, losas con texto, lupa, barras, advertencia, candado, escudo y hoja, con vaivén lento) y `vNN.js` declara
  las del video. Reparto: `src/lib/cea/jurado2/reparto.mjs` (un tesista distinto por video y tres jueces nuevos).
- `src/lib/cea/jurado2/comunes.mjs` — ayudas compartidas por los videos (curvas, golpes, «vida» de las piezas, chips,
  íconos, flechas, cajas y el tesista en casa).
- `src/tres/piezas.js` (piezas 3D) y `src/tres/escenario.js` (luces de estudio).
- La primera versión, **toda en 3D y con un búho 3D** (`src/tres/buho3d.js`), quedó en `src/tres/jurado2/v01_3d.js`
  (se usa con `src/tres/pagina.html` si el proyecto no define `escenas`; con `buho3d: true` el modo híbrido usa el búho
  3D en lugar del de imágenes).

Capa 2D (`src/lib/cea/jurado2.mjs`, común a la serie): subtítulos karaoke arriba (la palabra que suena en blanco; las
palabras clave en dorado dentro de un recuadro de selección con tiradores), etiqueta «PREGUNTA DEL JURADO · n» (sin
adelantar la respuesta), tarjeta **RESPUESTA MODELO** con el texto completo en pantalla toda la respuesta (se ilumina con
la voz y resalta sus claves) y el aviso «Respuesta orientativa: adáptala a tu investigación real», y el cierre (logo
oficial por bandas, el lema con la voz —«Prepárate para defender tu tesis» en el video 1, «Sigue aprendiendo» en el 2
y el de cada ficha en los demás (`lema` del proyecto)—, sello CEA EXPLICA, WhatsApp 997 489 442 y grupoceaperu.com). Cada video puede sumar
efectos de pantalla encima de la escena y del búho (`sobre`) o encima de todo, incluso del cierre (`encima`).

**Voz y duración.** Voz `voice-02` (es-MX) con el texto del PDF; la toma se ajusta con tempo por escena (gancho más
ágil, respuestas más pausadas: `JURADO2_TEMPO` en `tools/audio_prep.py`) y las palabras que el alineador junta se
reparten (`repartir()` en `tools/explica_seg.py`). El PDF pide 25–30 s, pero su guion completo no entra a ese ritmo sin
apurar la voz; el cliente decidió **45 s como máximo**. Los guiones 7 y 8 son más largos: tempo un poco mayor y pausas
más cortas (`JURADO2_AJUSTE`), sin apurar las respuestas. La voz dice «valor pe», «Spírman» y «Pírson» y los subtítulos
muestran «valor p», «Spearman» y «Pearson» (`cifras()`), y «cero punto cero tres» se ve como «0.03».

**Música nueva** (`build_music_jurado2` en `tools/audio_mix.py`): Re menor (Dm–B♭–F–C) a 120 bpm con ostinato de
pizzicato; golpe grave con «¡Cuidado!» y tic-tac en el gancho; suspenso con latido y reloj (Gm → A, sin resolver) en cada
pregunta; e-piano luminoso (F–C–Dm–B♭) y poca percusión en las respuestas; subida en el llamado a la acción y resolución
en Fa mayor con el logo.

Requisitos extra: `npm install` instala `three`, `puppeteer-core` y (opcional) `@sparticuz/chromium`. Fuera de Linux
x64, apunta `CHROME` a un Chrome o Chromium instalado (p. ej. `CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe"`).
Con la versión híbrida el render tarda ~0,3 s por fotograma con WebGL por software (unos 7 min por video en 2 núcleos;
la versión toda en 3D tardaba ~1 s por fotograma).

## AviMax · promoción + demo (horizontal 16:9, 64 s · pestaña «AviMax»)

Pedido del cliente: «entra a esta web (https://avimax-by-dc.web.app/) y crea un video promocional, con animaciones y una
historia para este producto, que sea tipo promoción y demo». Eligió **horizontal 16:9**, **unos 60 s** y pasar **sus
capturas**: mandó el panel real de la demo (tema oscuro), dos capturas de la web y el HTML y el CSS de la página (la web
no tiene logo aparte: se usa el cuadrado «AM» de su cabecera). Voces elegidas en las audiciones: **voice-07** (narradora)
y **voice-08** (Julio).

| Video | Archivo | Duración |
|---|---|---|
| AviMax: el lote te dice cómo va antes de que sea tarde | `avimax_promocion-demo_64s_16x9.mp4` | 63,5 s |

- **Historia:** Julio, un avicultor (personaje ficticio, con el polo celeste y la gorra de la foto de la web), cierra el
  ciclo y recién ve el total: «¿Ciento cincuenta y cuatro bajas… y recién me entero?» → el problema (cuaderno, dos
  planillas y Excel los domingos; el pico de bajas del día 18 se ve el día 42, sello «CICLO CERRADO») → entra la marca
  con el lema de la web → **demo en los tres pasos de la web**: 01 crea el lote, 02 registra el día en el celular (bajas,
  alimento, peso; «menos de 2 minutos»), 03 decide con indicadores (la captura real del panel en una ventana con
  perspectiva real y sus filas en grande: mortalidad, conversión, IEP fuera de meta, 7/10) → la alerta en rojo el mismo
  día y Julio: «¡Ahora sí lo veo a tiempo!» → engorde y ponedoras en un solo sistema (las fotos de la web), almacén de
  alimento y exportación a CSV/Excel → beneficios (−12 %, −8 %, 6 h, con la nota de **cifras ilustrativas** de la web) →
  «¡Y mis domingos vuelven a ser para la familia!» → cierre con la tarjeta amarilla de la web: «Prueba la demo»,
  avimax-by-dc.web.app y los dos WhatsApp (Braulio Delgado +51 988 316 533 y Renato Delgado +51 950 254 106).
- **Fiel a la web:** los datos son los de la demo (ENG-2026-04, IEP 180.8 frente a 380, almacén 3,540 kg…); la alerta
  se muestra dentro del sistema (la web no dice que mande notificaciones) y no se promete que funcione sin internet.
- **Identidad:** tema oscuro de `estilos.css` (fondo #0f0d08, amarillo #ffd23f → #e0a800), letra **Inter**
  (`@fontsource/inter`), el logo «AM», el fondo del hero (cuadrícula y focos) y los estilos de pastillas, botones y
  tarjetas. Captura del panel sin la barra del navegador (`assets/avimax/panel_demo_real.png`) y fotos recortadas de la
  web (`assets/avimax/foto_*.jpg`).
- **Código:** `src/projects/avimax-promo.mjs` (escenas, transiciones, efectos) + `src/lib/avimax/` (`marca.mjs`:
  tokens, texto, logo, piezas de interfaz, fondo y dibujo en perspectiva; `granja.mjs`: galpón por dentro en perspectiva,
  pollos animados, granja al atardecer, cuaderno, planilla, gráfico y sello; `pantallas.mjs`: ventana con la captura
  real, celular, registro del día, filas de metas, tarjetas de engorde/ponedoras, almacén, exportar y cierre).
  Personas: `src/lib/cea/personas.mjs` suma, como opciones nuevas, polo, cuello redondo, manga corta, gorra y manos con
  celular (fichas `julio` y `esposa`; las fichas anteriores no cambian). Audio: `tools/explica_seg.py` (`AVIMAX`, varias
  voces), `tools/audio_prep.py` y `tools/audio_mix.py` (`build_music_avimax`: problema en Re menor con tic-tac, corte
  seco con el sello, «drop» con campanas en Fa y groove Fa–Do–Rem–Sib con marimba).

## GROUP CEA · «Búho CEA te enseña – Normas APA 7» (TikTok y Facebook Reels, 9:16 · pestaña «Búho CEA te enseña · Normas APA 7»)

Pedido: serie de 11 tutoriales animados de 40 a 60 s con el **Búho CEA** como personaje principal (gancho, intro,
explicación con ejemplos visuales y cierre con «¡Síguenos y comparte este video para aprender más sobre tesis y normas
APA 7!» y el lema de GROUP CEA), «interactivos con muchos elementos visuales», con **una música mejor** y con los
personajes que haya. Calendario del cliente: semana 1 → videos 1 a 3, semana 2 → 4 a 6, semana 3 → 7 a 9, semana 4 →
10 y 11. Se hizo primero el **video 1, de prueba**, para validar el estilo antes de los demás; aprobado ese estilo,
siguen los videos 2 a 11, cada uno con **un gancho llamativo desde el primer instante** y, en varios (2, 3, 6, 9 y 11),
**una invitación a comentar** antes de la llamada final (encuesta o comentarios de ejemplo con una respuesta que se
escribe y se envía) para generar interacción.

| Video | Archivo | Duración |
|---|---|---|
| 1 · 5 errores que cometes al citar con APA 7 | `group-cea_apa7-01_5-errores-al-citar_60s_9x16.mp4` | 59,9 s |
| 2 · ¿Cita narrativa o cita parentética? | `group-cea_apa7-02_narrativa-vs-parentetica_42s_9x16.mp4` | 42,4 s |
| 3 · ¿Cómo citar correctamente una frase textual? | `group-cea_apa7-03_cita-textual-corta_47s_9x16.mp4` | 46,7 s |
| 4 · ¿Cómo presentar una cita de 40 palabras o más? | `group-cea_apa7-04_cita-textual-larga_48s_9x16.mp4` | 48,1 s |
| 5 · ¿Parafrasear también significa citar? | `group-cea_apa7-05_parafrasear-tambien-es-citar_44s_9x16.mp4` | 44,0 s |
| 6 · ¿Cómo utilizar correctamente et al. en APA 7? | `group-cea_apa7-06_como-usar-et-al_45s_9x16.mp4` | 45,2 s |
| 7 · ¿Cómo citar una comunicación personal en APA 7? | `group-cea_apa7-07_comunicacion-personal_47s_9x16.mp4` | 46,6 s |
| 8 · ¿Todas tus citas aparecen en las referencias? | `group-cea_apa7-08_citas-y-referencias_41s_9x16.mp4` | 40,8 s |
| 9 · ¿Cómo elaborar la referencia de un libro? | `group-cea_apa7-09_referencia-de-libro_46s_9x16.mp4` | 46,1 s |
| 10 · ¿Cómo colocar correctamente el DOI? | `group-cea_apa7-10_como-escribir-el-doi_42s_9x16.mp4` | 42,2 s |
| 11 · ¿Cómo presentar tablas y figuras? | `group-cea_apa7-11_tablas-y-figuras_55s_9x16.mp4` | 55,0 s |

El ZIP de la serie completa se genera bajo demanda en la vista previa (botón «Descargar los 11 videos»); contiene solo las versiones actuales de APA 7. No se versiona por superar el límite de 100 MiB de GitHub.

- **Segunda versión 7–11**: más elementos visuales animados (comunicaciones que viajan a la cita, comparación de hojas, libro que arma una referencia, identificador que pasa a formato de enlace y tabla que se ordena); el gancho del video 11 se regrabó para mejorar «cuidado».
- **Videos 8–11**: comparación de citas y referencias (con excepción de comunicaciones personales); referencia de libro sin ciudad; DOI como URL; tablas y figuras con número, título, contenido y nota cuando corresponda. Los videos 9 y 11 invitan a comentar. Ejemplos ilustrativos.
- **Video 7** (semana 3): STORYTIME con micrófono; comunicaciones no recuperables solo en el texto, ejemplo parentético y narrativo, y recordatorio de que no se incluyen en referencias. Ejemplos ilustrativos.

- **Video 1** (voz del búho: voice-02, es-MX; el audio dice «Grupo Cea» y la pantalla, GROUP CEA), **contado como una
  historia**: gancho con señal de ¡ALTO!, cintas de «ATENCIÓN», «¡TESISTA!» y el documento «Tesis_final_v7.docx» con
  cinco subrayados rojos numerados → «5 ERRORES AL CITAR CON APA 7» → intro con el contador de errores (el error 5 queda
  con candado, «¡HASTA EL FINAL!») → la cámara se sumerge en la tesis (hojas en 3D que pasan junto a la cámara, saltos con
  estelas de luz, cada escena vuela junto a la cámara al terminar) y cada error es un capítulo con tarjetas INCORRECTO ✗ /
  CORRECTO ✓ que llegan desde el fondo: página en la cita textual (sello FALTA LA PÁGINA, «p. 25» que se escribe,
  párrafo o marca de tiempo si no hay páginas), paráfrasis sin autor (sello SIN FUENTE), *et al.* (cuatro autores que se
  juntan, desde la primera cita y salvo ambigüedad), fuente olvidada en las referencias (NO ESTÁ; la entrada se agrega)
  y cita frente a referencia (se abre el candado; un hilo dorado une la cita con su referencia) → salimos de la tesis (la
  cámara retrocede): vuelve el documento del gancho y cada subrayado se corrige con un visto («SIN ERRORES», confeti,
  «Tesis_final_corregida.docx») → SÍGUENOS → SIGUIENDO, COMPARTE → tarjeta de GROUP CEA con «Tu investigación merece
  calidad», WhatsApp 997 489 442 y grupoceaperu.com. Unas 130 señales de efectos de sonido.
- **Video 2** (semana 1): gancho «DUELO» (señal de ¡CUIDADO! que se balancea; cae un «≠» entre las dos citas, la
  pantalla se parte en azul y dorado y el «≠» se vuelve «VS») → fichas 1 y 2 que se barajan → CITA NARRATIVA (se
  escribe en vivo; el búho se asoma por detrás de la tarjeta con la lupa) → CITA PARENTÉTICA (dos paréntesis gigantes
  se cierran sobre «Pérez, 2023») → «¡AMBAS SON CORRECTAS!» con el sello FUENTE RECONOCIDA → **¡COMENTA!**: encuesta
  «¿Y tú cuál usas más?» (narrativa / parentética) → SÍGUENOS, COMPARTE y la marca con «Aprende a investigar
  correctamente».
- **Video 3** (semana 1): gancho «¿COPIAR Y PEGAR?» (teclas CTRL + C y CTRL + V en 3D, la frase del libro se pega en la
  tesis sin la página; baliza de alarma con haces de luz en «¡Cuidado!» y una flecha que une el número de página del
  libro con la casilla «?») → comillas gigantes que chocan: CITA TEXTUAL CORTA y el contador de 39 casillas («MENOS DE
  40 PALABRAS») → caso 1 INCORRECTO (señal de ALTO; el pin del localizador cae sobre la casilla) → caso 2 CORRECTO (la
  tarjeta gira y se escribe «, p. 25»; comillas, autor + año + página) → caso 3 sin páginas (página web con párrafos
  numerados, «párr. 4», y video en 12:45, «marca de tiempo») → PARÁFRASIS ≠ CITA TEXTUAL → **¡COMENTA!** «¿Alguna vez
  olvidaste la página?» (comentarios de ejemplo y una respuesta que se envía) → SÍGUENOS, COMPARTE y la marca con «Tu
  tesis merece calidad».
- **Video 4** (semana 2): gancho «¡ATENCIÓN, TESISTA!» (sirena gigante con haces de luz y velo rojo; el párrafo completo
  de un libro, 44 palabras, se selecciona y dos comillas gigantes lo aprietan como cita corta → ✗) → CITA TEXTUAL y una
  cinta métrica que se estira hasta 40+ («LARGA» se estira con ella) → parte 1, el error: la cita larga entre comillas
  dentro del párrafo de la tesis y un contador que pasa la marca de 40 → parte 2, narrada: la tesis se encoge
  y una lista se marca regla por regla mientras el documento cambia (párrafo separado, las comillas salen volando,
  sangría de 1,27 cm en la regla de Word, interlineado doble, autor + año + página) → parte 3: la referencia cae antes del
  punto (✗) y salta después de la puntuación final → medidor de palabras: menos de 40 → COMILLAS, 40 o más → BLOQUE
  INDEPENDIENTE → SÍGUENOS, COMPARTE y la marca con «Aprende sin complicarte». La locución acompaña la lista de reglas.
- **Video 5** (semana 2): gancho «¡OJO!» (las dos O son ojos que miran y desconfían; dos palabras de la idea de un autor
  giran y cambian y una mano pega «¡YA ES MÍA!» sobre su nombre, que en «tuya» se tacha y se despega) → PARAFRASEAR
  coronado por una bombilla, ✓ CORRECTAMENTE y TUS PALABRAS + (Autor, año) → paso 1: la idea original con las palabras
  que se suelen cambiar numeradas (¡NO BASTA!) → paso 2: la versión con sinónimos, hilos entre cada palabra y su
  reemplazo, la casilla «?» y el sello SIN CITA → paso 3: la redacción propia (LA MISMA IDEA, «=» entre las bombillas),
  «(Pérez, 2023)» y el interruptor de la página opcional → PARAFRASEAR ✓ ≠ APROPIARTE ✗ → SÍGUENOS, COMPARTE y la marca
  con «Investigación con responsabilidad».
- **Video 6** (semana 2): gancho con una cita de 8 apellidos que no cabe en la pantalla (entran al compás, cada vez más
  rápido, con un contador de AUTORES; la cámara se aleja, cota roja «¡8 APELLIDOS EN UNA CITA!» y sello ¡ERROR!) →
  ¡LA SOLUCIÓN!: la tira se pliega como un acordeón hasta «(Pérez et al., 2023)» → parte 1: con 3 o más autores, primer
  apellido + et al. desde la 1.ª cita (la tarjeta gira de INCORRECTO a CORRECTO) → parte 2: et al. sin cursiva y con
  punto (abreviatura de et alii, «y otros») → parte 3: si dos obras quedan iguales al abreviar, más apellidos hasta
  diferenciarlas → «¡AHORA YA SABES!» → encuesta «¿LO SABÍAS?» SÍ / NO → SÍGUENOS, COMPARTE y la marca con «APA 7
  explicado fácilmente». (La pausa antes de la llamada final se alargó a 1,1 s para que la encuesta se alcance a leer.)
- **Identidad:** azul #0B2E59 y dorado #C89B3C, subtítulos grandes (karaoke con las frases clave en dorado, ocultos
  cuando la pantalla ya muestra el mismo título), ejemplos en tarjetas tipo documento con letra **Tinos**
  (`@fontsource/tinos`, OFL-1.1; métricas compatibles con Times New Roman), cabeceras en Montserrat y logo oficial al final.
- **Personaje: solo el búho narrador, que se mueve por la pantalla** (`directorBuho` en `viaje.mjs`: claves de
  posición, tamaño = profundidad, capa delante o detrás de las tarjetas, arcos, aplastado al aterrizar, estela de
  velocidad y lupa con el ojo aumentado). Se zambulle en la tesis, se asoma por encima de una tarjeta con su lupa, salta
  a primer plano, pasa junto a la cámara, entra deslizándose, cae desde arriba y una tarjeta le cae encima, tacha los
  apellidos de sobra volando sobre ellos, revisa la lista de referencias con la lupa, sube desde el borde en primer plano
  y pulsa SÍGUENOS y COMPARTE con un cabezazo. Es el PNG original (expresiones que cambian en seco, pico que habla,
  birrete en la marca). Reemplaza a los personajes de las versiones anteriores, que no aportaban: la tesista detrás de
  la laptop (v1) y el jurado con paletas OBSERVADO / APROBADO (v2); su código sigue en `personajes.mjs`
  (`tesistaEscritorio`, `juradoMesa`).
- **Música nueva** (`build_music_apa7` en `tools/audio_mix.py`, 120 BPM): instrumentos muestreados reales de la
  SoundFont **GeneralUser GS v2.0.3** (S. Christian Collins; su licencia permite usarla sin restricción para crear
  música propia, privada o comercial) tocados con **TinySoundFont**. Gancho en Re menor (cuerdas, pizzicato que crece,
  golpe orquestal en «¡Alto!», redoble de timbal) → «drop» en Fa con el «5» (batería, bajo sintetizado, piano eléctrico,
  marimba y un motivo de kalimba) → corte seco en «el quinto error» → base liviana bajo cada error, con un color
  distinto por error y redoble + platillo en cada cambio → estribillo con metales, kalimba y glockenspiel en el cierre →
  acorde final de piano, cuerdas y glockenspiel con el logo. Los videos 2 a 11 usan la misma canción con su propia
  tonalidad e instrumento del motivo (`tono` y `lead` en las marcas `T` de cada video: el 2 con vibráfono, el 3 con
  xilófono, el 4 con steel drums, el 5 con caja de música, el 6 con glockenspiel), el golpe orquestal en la alerta del gancho (`alto`), una base por sección y, bajo la invitación a
  comentar, la batería que baja y vuelve con todo en la llamada final.
- **Nota académica:** autores, títulos y DOI son ilustrativos; los guiones resumen reglas generales de APA 7 y cada
  universidad puede pedir requisitos adicionales.
- **Código:** `src/projects/cea-apa7-01.mjs` → `src/lib/cea/apa7/`: `base.mjs` (fuentes, paleta, curvas, íconos),
  `fondo.mjs`, `documento.mjs` (texto tipo documento, `tarjetaCita`, sello de goma), `subtitulos.mjs` (karaoke),
  `personajes.mjs`, `piezas.mjs` (barra de la serie, contador de errores, cabeceras, píldoras, CTA, tarjeta de marca),
  `viaje.mjs` (profundidad: hojas de la tesis en 3D, saltos de cámara con estelas, entradas desde el punto de fuga,
  director del búho, hilo dorado),
  `plantilla.mjs` (orden de capas común a los 11 videos), `serie.mjs` (lo común a los videos 2 a 11: tiempos por
  escena, cámara, viaje por la tesis, invitación a comentar con encuesta o comentarios, llamada final, marca, teclas 3D
  y baliza de alarma) y `v01.mjs` … `v11.mjs` y `resto.mjs` (escenas y tiempos de cada video; `src/projects/cea-apa7-NN.mjs`). Audio:
  `tools/explica_seg.py` (`APA7`), `tools/audio_prep.py` y `tools/audio_mix.py`.
- **Para regenerarlo** hace falta, además, `pip install --no-deps tinysoundfont` y la SoundFont: descarga
  `GeneralUser-GS.sf2` (32 MB) desde la página del autor (https://www.schristiancollins.com/generaluser) o su repositorio
  oficial (https://github.com/mrbumpy409/GeneralUser-GS) y guárdala en `video/build/sf2/GeneralUser-GS.sf2` (no se
  versiona). Luego: `PYTHON=python3 npm run build:cea-apa7-01` (y `build:cea-apa7-02`, `build:cea-apa7-03`, …).

## Vista previa en el navegador

```bash
cd video
npm run preview        # http://localhost:8080   (otro puerto: PORT=3000 npm run preview)
```

Página con pestañas: **«Búho CEA te enseña · Normas APA 7»** (la serie nueva, abierta por defecto), **«AviMax»** (la promo + demo horizontal), **«El jurado pregunta · Nivel 3»** (la tercera tanda), **«El jurado pregunta · Nivel 2»** (la serie con personas y piezas 3D), **«App del Portal»**, **«Videos 11/11/2026»** (la serie «El jurado pregunta») y **«Videos anteriores»** (GROUP CEA: tesis, Portal del Cliente, tutoriales del portal, cursos y Tesis 2 · ferretería · cualquier negocio), cada una con sus videos por grupo (`/#videos-11-11-2026` y `/#anteriores` abren cada pestaña): reproductor con portada,
duración, peso y botón de descarga. Solo necesita Node, sin `npm install`: `preview/server.mjs` no usa
dependencias y las portadas ya están en `preview/portadas/`. La pestaña «Videos 11/11/2026» tiene el botón **«Descargar los 10 videos (ZIP)»** (`/jurado-11-11-2026.zip` → `group-cea_el-jurado-pregunta_10-videos_11-11-2026.zip`, ~97 MB): el servidor lo arma sin dependencias (ZIP sin compresión, con CRC-32), lo guarda en `export/` junto a los videos (también está en la rama, para bajarlo desde GitHub) y lo rehace solo si falta o si ya no coincide con los videos (nombre o tamaño de cada MP4; después hay que confirmarlo de nuevo en git). La pestaña «El jurado pregunta · Nivel 3» tiene dos botones, **«Videos 1 a 5 (ZIP)»** y **«Videos 6 a 10 (ZIP)»** (`/jurado-nivel-3-videos-01-05.zip` → `group-cea_el-jurado-pregunta_nivel-3_videos-01-a-05.zip` y `/jurado-nivel-3-videos-06-10.zip` → `…_videos-06-a-10.zip`, ~97 MB cada uno), armados igual: en dos partes porque GitHub no acepta archivos de más de 100 MB (en `preview/server.mjs`, `zip` puede ser una lista de partes con sus videos). En la página, cada video, portada y botón de descarga lleva `?v=<tamaño+fecha>` del archivo: al regenerar un video el navegador baja el nuevo y no la copia que tenía en caché. Rutas directas: `/apa7-01.mp4` … `/apa7-11.mp4`, `/avimax-promo.mp4`, `/jurado3-01.mp4` … `/jurado3-10.mp4`, `/jurado2-01.mp4` … `/jurado2-10.mp4`, `/jurado-01.mp4` … `/jurado-10.mp4`, `/tut-tesista-h.mp4`, `/tut-tesista-v.mp4`, `/tut-asesor-h.mp4`, `/tut-asesor-v.mp4`, `/curso-ia.mp4`, `/cea-marco-teorico.mp4`, `/cea-tema-tesis.mp4`, `/cea-metodologia.mp4`, `/cea-resultados.mp4`, `/cea-sustentacion.mp4`, `/cea-problema.mp4`, `/cea2-problema.mp4` … `/cea2-jurado.mp4`, `/anuncio.mp4`,
`/tutorial.mp4`, `/anuncio-negocios.mp4` y `/tutorial-negocios.mp4` (`.jpg` para la portada;
`?descargar=1` baja el archivo). Si se vuelve a renderizar un video, `npm run portadas` regenera las
portadas (necesita ffmpeg, p. ej. `PYTHON=python3` con `imageio-ffmpeg`).

## Cómo regenerarlos

Requisitos: Node 18+ y Python 3.10+ con `numpy scipy imageio-ffmpeg` (ffmpeg con librubberband
viene incluido en `imageio-ffmpeg`).

```bash
cd video
npm install
pip install numpy scipy imageio-ffmpeg
PYTHON=python3 npm run build            # los cuatro
PYTHON=python3 npm run build:tutorial   # o build:anuncio, build:anuncio-negocios, build:tutorial-negocios
PYTHON=python3 npm run build:cea-marco-teorico   # GROUP CEA · video 1
PYTHON=python3 npm run build:cea-tema-tesis      # GROUP CEA · video 2
PYTHON=python3 npm run build:cea-metodologia     # GROUP CEA · video 3
PYTHON=python3 npm run build:cea-resultados      # GROUP CEA · video 4
PYTHON=python3 npm run build:cea-sustentacion    # GROUP CEA · video 5
PYTHON=python3 npm run build:cea-problema        # GROUP CEA · video 6
PYTHON=python3 npm run build:cea-portal-motion   # GROUP CEA · Portal del Cliente, laptop (y build:cea-portal-celular, build:cea-portal-celular-buho)
PYTHON=python3 npm run build:cea-curso-ia        # GROUP CEA · promo del curso «Aumenta tus ventas con IA»
PYTHON=python3 npm run build:cea-tutorial-tesista-h   # GROUP CEA · tutorial del portal, tesista 16:9 (y -v, cea-tutorial-asesor-h, -v)
PYTHON=python3 npm run build:cea2-problema       # GROUP CEA · Tesis 2 (también cea2-objetivos, cea2-metodologia, cea2-encuesta, cea2-jurado)
PYTHON=python3 npm run build:cea-jurado-01       # GROUP CEA · «El jurado pregunta» 1 (hasta cea-jurado-10)
PYTHON=python3 npm run build:cea-app-instalar     # GROUP CEA · App del Portal (también cea-app-notificaciones)
PYTHON=python3 npm run build:cea-jurado2-01      # GROUP CEA · «El jurado pregunta – Nivel 2» 1 (personas 2D + piezas 3D)
PYTHON=python3 npm run build:cea-jurado2-02      # GROUP CEA · «El jurado pregunta – Nivel 2» 2 (hipótesis general y específicas)
PYTHON=python3 npm run build:cea-jurado2-03      # GROUP CEA · «El jurado pregunta – Nivel 2» 3 (hasta cea-jurado2-10; plantilla)
PYTHON=python3 npm run build:cea-jurado3-01      # GROUP CEA · «El jurado pregunta – Nivel 3» 1 (también cea-jurado3-02 … cea-jurado3-10)
PYTHON=python3 npm run build:avimax-promo         # AviMax · promoción + demo horizontal (antes: python tools/explica_seg.py avimax-promo)
PYTHON=python3 npm run build:cea-apa7-01         # GROUP CEA · «Búho CEA te enseña – Normas APA 7» 1 (necesita tinysoundfont y la SoundFont, ver su sección)
PYTHON=python3 npm run build:cea-apa7-02         # … video 2 (igual con build:cea-apa7-03 … build:cea-apa7-11)
```

Pasos individuales (`--project anuncio|tutorial|anuncio-negocios|tutorial-negocios|cea-marco-teorico|cea-tema-tesis|cea-metodologia|cea-resultados|cea-sustentacion|cea-problema|cea2-problema|cea2-objetivos|cea2-metodologia|cea2-encuesta|cea2-jurado|cea-portal-motion|cea-portal-celular|cea-portal-celular-buho|cea-curso-ia|cea-tutorial-tesista-h|cea-tutorial-tesista-v|cea-tutorial-asesor-h|cea-tutorial-asesor-v|cea-jurado-01 … cea-jurado-10|cea-app-instalar|cea-app-notificaciones|cea-jurado2-01 … cea-jurado2-10|cea-jurado3-01 … cea-jurado3-10|avimax-promo|cea-apa7-01 … cea-apa7-11`, por defecto `anuncio`):

| Comando | Qué hace |
|---|---|
| `python tools/audio_prep.py --project tutorial` | Recorta y ubica las locuciones (`assets/audio/raw/`) en la grilla de 120 BPM → `build/<proyecto>/voice.wav` y `timeline.json` (marcas por palabra y envolventes para el lip-sync) |
| `node src/render.mjs --project tutorial --cues` | Genera `build/<proyecto>/cues.json` (momento exacto de cada efecto de sonido) |
| `python tools/audio_mix.py --project tutorial` | Sintetiza música + efectos, ducking bajo la voz, limitador y normalización → `mix_master.wav` |
| `node src/render.mjs --project tutorial` | Dibuja los fotogramas y los codifica con ffmpeg → `export/…mp4` |
| `node src/render.mjs --project tutorial --stills 4.2,12.6` | Fotogramas PNG de control en `build/<proyecto>/stills/` |
| `node src/render.mjs --project tutorial --from 7 --to 15` | Previsualiza un tramo → `build/<proyecto>/preview.mp4` |
| `python tools/align_words.py clip.wav "texto"` | Inicio de cada palabra de una locución nueva (para las `marks` de `audio_prep.py`) |
| `python tools/plot_align.py clip.wav "texto" control.png 2.0 4.5` | Gráfico de energía + marcas de un tramo, para revisar las palabras que el alineador ubica mal |

## Estructura

- `src/projects/anuncio.mjs`, `src/projects/tutorial.mjs` — storyboards (`makeAnuncio` / `makeTutorial`) con el tema de ferretería: tiempos clave derivados de las marcas de la locución, escenas, toques de la mano, transiciones y señales de SFX.
- `src/projects/anuncio-negocios.mjs`, `src/projects/tutorial-negocios.mjs` — los mismos storyboards con el tema «cualquier negocio» (textos, productos, rubros por escena y extras: palabra rotativa, insignias de rubro, carrusel y corona de rubros).
- `src/lib/rubros.mjs` — datos de cada rubro (nombre de la tienda, saludo, categorías, ejemplo de dictado). `src/lib/glyphs.mjs` — íconos de línea de los rubros y patrón de fondo de comercio.
- `src/lib/cta.mjs` — botón de WhatsApp con el número (dígitos sincronizados con la voz).
- `src/lib/ui.mjs`, `src/lib/ui2.mjs` — pantallas de la app redibujadas en vectores (Inicio, Inventario, Revisar producto, overlay de IA, dictado, resultado de la lista, Cobro, Boleta, Compartir, Ventas, launcher de Android) con la paleta de `colors.xml` y los íconos de `res/drawable`; el rubro activo se cambia con `setBiz()`.
- `src/lib/phone.mjs` — maqueta del teléfono · `donjose.mjs` — personaje con lip-sync · `paper.mjs` — cuaderno y lista a mano · `fx.mjs` — fondos, confeti, transiciones · `kinetic.mjs` — tipografía cinética · `draw.mjs` — primitivas, ícono de la app y mano de tutorial.
- `tools/audio_prep.py`, `tools/audio_mix.py` — audio (configuración por proyecto). `tools/align_words.py` — marcas por palabra de una locución. `tools/analyze_audio.py`, `tools/sheet.py` — utilidades de revisión.
- `src/projects/cea-marco-teorico.mjs`, `src/projects/cea-tema-tesis.mjs`, `src/projects/cea-metodologia.mjs`, `src/projects/cea-resultados.mjs`, `src/projects/cea-sustentacion.mjs`, `src/projects/cea-problema.mjs` — storyboards de los videos 1 a 6 de GROUP CEA · `src/projects/cea2-*.mjs` + `src/lib/cea/explica.mjs` — serie «CEA EXPLICA» (Tesis 2): diseño, subtítulos, transición y cierre comunes · `src/projects/cea-portal-motion.mjs`, `src/projects/cea-portal-celular.mjs`, `src/projects/cea-portal-celular-buho.mjs` + `src/lib/cea/portal.mjs` + `tools/portal/` — anuncio del Portal del Cliente (laptop, celular y celular con el búho) con capturas reales (`assets/portal/`) · `src/projects/cea-tutorial-{tesista,asesor}-{h,v}.mjs` + `src/lib/cea/tutorial.mjs` (motor de acciones, laptop/celular, cámara, cursor, menú ☰, pasos, cierre) + `src/lib/cea/tutorial-tesista.mjs`, `tutorial-asesor.mjs` (guiones) + `tools/portal/pantallas_tutorial.mjs`, `datos_tutorial.mjs` — tutoriales del portal · `src/projects/cea-curso-ia.mjs` + `src/lib/cea/curso.mjs` — promo del curso «Aumenta tus ventas con inteligencia artificial» (estilo del flyer: vidrio, íconos con brillo, tira de las 10 sesiones). `src/lib/cea/cierre.mjs` — cierre de marca común (logo por bandas, titular, botón de WhatsApp, web y globo del búho). `src/lib/cea/brand.mjs` — paleta, fuentes, logos (recorte y versión en negativo para fondos azules), fondos y encabezado «PASO n» (o una etiqueta propia, p. ej. «RUTA 1») · `src/lib/cea/buho.mjs` — el búho (carga los PNG por expresión y los parches del pico, flotación, balanceo suave, pico que habla con `voiceCurves()` y cambio de expresión con «pop») · `src/lib/cea/academic.mjs` — íconos académicos (libros, artículos, base de datos, maletín, edificio, personas, ubicación, calendario, candado, diana, micrófono, ojo, burbuja, universidad, tabla…), flechas animadas, hojas, píldoras y sellos. `tools/buho_matte.py` — recorte con transparencia de expresiones nuevas del búho · `tools/buho_boca.py` — parches del pico (boca abierta/cerrada).
- `assets/cea/` — logos oficiales de GROUP CEA (isotipo y logo completo, WebP con transparencia) y `buho/` con el búho de la marca en 13 expresiones (PNG con transparencia) y `buho/boca/` con los parches del pico; `assets/audio/raw/cea_*.wav`, `cea2_*.wav`, `cea3_*.wav`, `cea4_*.wav`, `cea5_*.wav` y `cea6_*.wav` — locución por escena de los videos 1 a 6; `ce2_*.wav` — una toma por video de la serie «CEA EXPLICA» (`tools/explica_seg.py` → `tools/explica/*.json`); `curso_ia_ventas.wav` — toma única de la promo del curso de IA; `tutorial_tesista.wav` y `tutorial_asesor.wav` — tomas de los tutoriales del portal.
- `src/projects/cea-jurado2-01.mjs` … `cea-jurado2-10.mjs` + `src/lib/cea/jurado2.mjs` + `src/lib/cea/jurado2/` (`escenas.mjs`, `rodaje.mjs`, `comunes.mjs`, `efectos.mjs`, `calma.mjs`, `v01.mjs`, `v02.mjs`; plantilla de los videos 3 a 10: `plantilla.mjs`, `elementos.mjs`, `reparto.mjs`, `v03.mjs` … `v10.mjs`) + `src/lib/cea/personas.mjs` + `src/tres/` (`piezas.js`, `escenario.js`, `buho3d.js`, `anim.js`, `capas.html`, `capas.js`, `jurado2/v01.js`, `jurado2/v02.js`, `jurado2/comun.js`, `jurado2/v03.js` … `v10.js`; la versión toda en 3D: `pagina.html`, `jurado2/v01_3d.js`) + `src/lib/tres.mjs` — serie «El jurado pregunta – Nivel 2»: escenas 2D con personas, pocas piezas 3D (three.js en Chromium sin pantalla) y el búho de imágenes (`src/lib/cea/buho.mjs`); `assets/audio/raw/jurado2_01.wav` … `jurado2_10.wav` — una toma por video.
- `preview/server.mjs` — página de vista previa (Node sin dependencias, con Range para el streaming) · `preview/portadas/` — portada de cada video (720 px de ancho).
- `assets/audio/raw/` — locuciones TTS (narradora y Don José), incluido `cierre_whatsapp.wav` con el número.
- `assets/img/brocha_*.jpg` y `assets/img/negocios/` — fotos de producto generadas para las demos (brocha, polo, ropa y útiles escolares). Las de ferretería y cafetería son las de la app (`res/drawable-nodpi/`).

Fuentes: Poppins, Roboto, Caveat, Montserrat y Playfair Display (SIL OFL, vía `@fontsource`).
Los botones de WhatsApp usan un ícono genérico de chat (sin logotipos de terceros).
