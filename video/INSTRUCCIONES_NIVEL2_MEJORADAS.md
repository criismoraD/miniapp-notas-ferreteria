# «El jurado pregunta: ¿qué responderías? – Nivel 2» · instrucciones mejoradas

Versión de trabajo de `INSTRUCIONES_NUEVAS.pdf`. **La idea principal no cambia**: videos verticales educativos en los
que el jurado hace una pregunta difícil de la sustentación y se muestra una respuesta modelo clara, en azul marino y
dorado y con el búho de GROUP CEA como presentador. Lo nuevo son reglas concretas para producir los 10 videos con el
mismo nivel y en menos tiempo, a partir de lo aprendido en el video 1.

> **Cambio respecto del PDF (pedido del cliente después de la primera versión del video 1):** las escenas son 2D, con
> **personas** (jurado y tesistas) que interactúan como en el video de referencia, y **solo algunos elementos van en
> 3D**. El búho es **el de siempre: la serie de imágenes (PNG) con 13 expresiones** de GROUP CEA; narra desde su
> podio y además **entra a la escena** (salta al escritorio, al atril…). El PDF decía «sin personajes humanos»; esa
> regla queda reemplazada. (Se probó un búho 3D y el cliente prefirió el de imágenes.)

## 1. Formato

| | |
|---|---|
| Lienzo | 9:16 · 1080×1920 · 30 fps · MP4 H.264 + AAC, −14 LUFS |
| Paleta | azul marino `#0B2E59` (fondos), dorado `#C89B3C` / `#F2C96A` (acentos, claves), blanco (texto) |
| Tipografía | Montserrat (700–900 en titulares y subtítulos, 600 en notas) |
| Estética | **híbrida**: escenas vectoriales 2D con degradados suaves (sala de sustentación, mesa del jurado, pantalla de proyección, atril, cuarto del tesista de noche), polvo dorado, trazos de luz y viñeta; **pocas piezas 3D** (three.js) en los momentos clave: señal «!», libro TEORÍAS, tesis que se abre, el gran «?», escudo, marcador |
| Personajes | **personas 2D** (bustos vectoriales, cabeza grande, como en la referencia): el jurado de tres (presidente, secretaria, vocal) y el tesista; parpadean, respiran, hablan, asienten, anotan, levantan la mano, aplauden, sudan en las preguntas y sonríen en las respuestas. Los autores siguen siendo tarjetas sin rostro. El búho de imágenes es el presentador |
| Marca | logo oficial de GROUP CEA, WhatsApp 997 489 442 y grupoceaperu.com en el cierre |

## 2. Duración: elegir antes de grabar

El PDF pide 25–30 s, pero sus guiones tienen 75–95 palabras. A un ritmo natural y sin apuro (como pide el mismo PDF),
eso son **40–45 s**. Hay dos caminos y hay que elegir uno por video:

- **Guion completo → 40–45 s**: es lo que decidió el cliente («dejémoslo en 45 s como máximo») y lo que se hizo en los
  10 videos (41–45 s). Si una toma pasa de 45 s, primero se acortan las pausas entre bloques y se sube apenas el tempo
  del gancho, las preguntas y el cierre (`JURADO2_AJUSTE` en `tools/audio_prep.py`); las respuestas modelo no se apuran.
- **Corte a 25–30 s** → guion de 55–65 palabras: una sola frase de gancho, la información útil en una frase y las dos
  respuestas modelo resumidas (máximo 20 palabras cada una), sin tocar las preguntas del jurado.

Nunca se acelera la voz para «meter» el texto: las respuestas modelo van más pausadas que el resto.

## 3. Estructura (8 tiempos) y qué se ve

| Tiempo | Voz | En pantalla | Regla |
|---|---|---|---|
| 1. Gancho | 1–2 frases con energía | la sala de sustentación desde el **fotograma 0**: el jurado reacciona (lentes, brazos cruzados, anota), señal «!» 3D, el tesista de espaldas suda | el gancho se ve y se oye en el primer segundo |
| 2. Introducción | qué vas a aprender | el tesista estudiando; el búho entra a la escena y le muestra la pieza 3D (tesis → capítulo) | corte con zoom y destello o barrido |
| 3. Información útil | el concepto clave | el tesista expone frente a una diapositiva que se arma con la voz (2–3 piezas que se conectan); el búho señala | cada pieza entra con su palabra |
| 4. Pregunta 1 | «Supongamos que te preguntan…» | etiqueta «PREGUNTA DEL JURADO · 1»; un jurado pregunta (micrófono encendido) y aparece el «?» 3D; el tesista piensa | **no** mostrar la respuesta todavía |
| 5. Respuesta 1 | «Puedes decir: …» (más lento) | tarjeta RESPUESTA MODELO abajo; arriba, el tesista responde con su diapositiva y el jurado asiente y anota | la tarjeta se queda completa toda la respuesta |
| 6. Pregunta 2 | repregunta del jurado | etiqueta «PREGUNTA DEL JURADO · 2»; otro jurado levanta la mano; piezas en duda | igual que la pregunta 1 |
| 7. Respuesta 2 | «Responde: …» (más lento) | tarjeta + criterios con visto (✓); el jurado aprueba | claves en dorado |
| 8. Llamado a la acción | «Guarda este video y prepárate…» + «CEA EXPLICA» | el jurado aplaude, marcador 3D «guardar» y cierre de marca | breve y ligado al aprendizaje |

## 4. Ritmo visual

- Un cambio visible cada **2–3 s**, siempre amarrado a una palabra de la voz (las marcas por palabra de
  `timeline.json`): entra una pieza, la cámara se acerca o gira, algo se ilumina o se marca.
- Movimientos permitidos: acercamiento lento continuo, barrido lateral (con desenfoque de movimiento), zoom que se
  «zambulle» en un objeto con destello dorado, planos cortos de un jurado. Nada queda quieto: si no pasa nada, la cámara
  deriva, las personas respiran y parpadean, y las piezas 3D flotan.
- Cada toma cambia de punto de vista (sala con el jurado → tesista → diapositiva → primer plano de quien pregunta).
- El movimiento sale de la cámara que se acerca despacio y de los elementos que aparecen con la voz, no de pulsos.
- **Personas distintas en cada video** (pedido del cliente): otra tesista o tesista (varía género, peinado, tono de piel
  y ropa) y otra combinación de jurado. Las fichas están en `src/lib/cea/personas.mjs` (`FICHAS`); para un video nuevo se
  agregan fichas nuevas en lugar de cambiar las existentes, así los videos anteriores no cambian.
- Efectos con medida: anillos de pulso, brillo en el objeto clave, partículas lentas. Sin parpadeos ni sacudidas largas.
- **Ritmo tranquilo (decisión del cliente).** El cliente pidió más efectos en el video 2, los vio exagerados y luego
  dijo «tiene muchos pulsos muy rápido». Desde entonces: **ningún golpe de zoom ni temblor**, ningún rebote o resorte al
  entrar (todo entra con un deslizamiento suave de ~0,5 s: `src/lib/cea/jurado2/calma.mjs`), brillos que suben y bajan
  despacio, nada que titile o parpadee, sin anillos que se expanden, ráfagas ni chispas, el búho casi sin saltos (una o
  dos caras por bloque) y efectos de sonido suaves y espaciados (unos 30 por video, sin un «pop» por cada elemento).
  **Transiciones tranquilas** (`crearRodaje(tomas, { calma: true })`): deslizamientos de ~0,9 s (0,4 s de salida y 0,48 s
  de entrada, curva suave, la mitad de desenfoque) en lugar de barridos de 0,46 s; para pasar a otra escena (p. ej. a la
  noche del tesista), un fundido a azul marino con un acercamiento leve, **nunca un destello blanco**; cortes limpios sin
  fotograma barrido; el búho aterriza sin aro. Whoosh largos y bajos (0,75 s, ganancia 0,2) con el pico en el corte.
  Lo que sigue describe la etapa anterior y queda solo como referencia de lo que **no** hay que volver a hacer: un **golpe de zoom** corto y leve (1,5–3 %) solo en los
  impactos importantes (algo aparece, se cruza, se divide o se conecta), **casi sin temblores** (a lo sumo uno, pequeño,
  en el gancho), **sin parpadeos** de luz, chispas y ondas **pocas y tenues**, rayos de luz suaves, palabras clave del
  cierre que golpean con resaltador, **eslabones que se cierran** para los vínculos y **vistos** para los aciertos. Líneas
  de foco tenues sobre quien pregunta. Confeti, poco y solo en el cierre. Efectos de sonido suaves (pop, swipe, brillo,
  visto) y como máximo dos o tres impactos graves en todo el video.
- Los objetos no se salen del cuadro ni quedan debajo de los textos (subtítulos arriba, tarjeta abajo). En los planos
  cortos del jurado se oculta el letrero de la pared para que no choque con la cabecera.

## 5. Textos en pantalla

- **Subtítulos karaoke** en la franja superior (17–23 % de la altura), de 2 a 5 palabras por trozo, sin cortar en
  palabras como «de», «la» o «tu». La palabra que suena se ve blanca y un poco más grande; las que vienen, tenues. Las
  **palabras clave** van en dorado dentro de un recuadro de selección con tiradores.
- **Etiqueta «PREGUNTA DEL JURADO · n»** con micrófono mientras se formula la pregunta.
- **Tarjeta «RESPUESTA MODELO»**: el texto completo, entre comillas, queda en pantalla toda la respuesta; se ilumina con
  la voz y resalta 4–5 claves. Siempre lleva la nota **«Respuesta orientativa: adáptala a tu investigación real.»**
- Durante las respuestas no hay subtítulos aparte: la tarjeta cumple esa función.
- Márgenes internos amplios en tarjetas y píldoras (el texto nunca toca el borde).

## 6. El búho (el de imágenes, también dentro de la escena)

- Es la mascota de GROUP CEA de siempre: **la serie de imágenes PNG** (`assets/cea/buho/`, 13 expresiones: feliz,
  curioso, guiño, sorprendido, serio, pensativo, emocionado, confundido, idea, riendo, preocupado, confiado y con
  birrete). Es **el mismo** búho en todo el video: narra desde su podio y también **interactúa con las personas**.
- Posición: abajo a la derecha sobre su podio azul con aro dorado; **abajo a la izquierda y más pequeño** en las
  respuestas (para no tapar la tarjeta); al centro en el cierre. En algunas tomas **salta a la escena** (sin podio):
  sobre la pila de libros del escritorio del tesista, sobre el atril junto a la diapositiva. Entre un lugar y otro salta
  en arco (se inclina hacia donde va, se estira al despegar, se aplasta al aterrizar y deja un aro dorado).
- Habla con la voz (pico sincronizado), flota y se balancea suave. Cambia de expresión con **cambio seco** (nunca con
  fundido): sorprendido o serio en el gancho, curioso o pensativo en las preguntas, confiado o feliz en las respuestas,
  guiño en el llamado a la acción y **birrete** en el cierre.
- Gestos en las palabras clave: se inclina hacia la pieza que se nombra, ladea la cabeza al pensar durante las
  preguntas, pequeño salto en la idea principal y saltitos de entusiasmo al empezar y con «CEA EXPLICA».

## 7. Voz

- Voz `voice-02` (español latinoamericano), natural, segura y didáctica. Gancho con energía; respuestas más pausadas.
- Pronunciación: el TTS dice «Grupo Cea» y «Cea Explica»; en pantalla se escribe **GROUP CEA** y **CEA EXPLICA**.
- Después de grabar, revisar que el alineador no junte palabras (se reparten con `repartir()`).

## 8. Música y efectos

- Música propia de la serie (`build_music_jurado2`): Re menor, tensa en el gancho y en las preguntas (latido y reloj),
  luminosa en las respuestas, subida en el llamado a la acción y resolución con el logo.
- La música va 11–15 dB por debajo de la voz (más baja en las respuestas). Efectos breves en cada cambio visual
  (whoosh, pop, papel, brillo, visto), siempre por debajo de la voz.

## 9. Precisión académica

- Las respuestas modelo son **orientativas**: el tesista las adapta a su investigación real.
- Nunca afirmar procedimientos que no se aplicaron (p. ej. «validé con juicio de expertos» solo si se hizo).
- Autores, años y cifras en pantalla son genéricos o ilustrativos (tarjetas «AUTOR A», «(Autor, año)»); si se usa un
  dato concreto, se marca como ejemplo.

## 10. Lista de control por video

- [ ] El gancho se mueve desde el primer fotograma y se entiende sin sonido.
- [ ] Ninguna pantalla queda quieta más de 3 s; cada cambio cae en una palabra.
- [ ] Las preguntas no adelantan la respuesta; las respuestas quedan completas en pantalla con sus claves.
- [ ] Nota «orientativa» en cada tarjeta de respuesta.
- [ ] Nada se corta en los bordes; el búho no tapa textos.
- [ ] Las personas reaccionan a lo que se dice (miran, asienten, anotan, levantan la mano) y el búho interactúa con
      ellas al menos en dos tomas.
- [ ] Cierre con logo, «CEA EXPLICA», WhatsApp y web.
- [ ] Audio a −14 LUFS, voz clara por encima de la música.

## 11. Producir los videos 2 a 10

1. Guion del PDF (o el corte de 25–30 s) en `tools/explica_seg.py` → `JURADO2[NN]` (bloques `s1_gancho` … `s8_cta`).
2. Toma de voz con `voice-02` en `assets/audio/raw/jurado2_NN.wav` y `python tools/explica_seg.py cea-jurado2-NN`.
3. Tempo en `tools/audio_prep.py` (`JURADO2_TEMPO[NN] = (general, respuestas)`) y `python tools/audio_prep.py --project cea-jurado2-NN`.
4. Desde el video 3: **ficha** `src/lib/cea/jurado2/vNN.mjs` para la plantilla `src/lib/cea/jurado2/plantilla.mjs`
   (reparto distinto de los videos anteriores en `reparto.mjs`; visuales por tiempo como listas de elementos de
   `elementos.mjs`, que aparecen con la palabra que los nombra; piezas 3D en `src/tres/jurado2/vNN.js` con
   `crearPiezasDe` de `comun.js`) y proyecto `src/projects/cea-jurado2-NN.mjs` (tres líneas). Para los videos 1 y 2: escenas 2D y tomas en `src/lib/cea/jurado2/vNN.mjs` (reutilizando `escenas.mjs`, `rodaje.mjs`, `comunes.mjs`,
   `efectos.mjs` y las personas de `src/lib/cea/personas.mjs`; `v02.mjs` es la plantilla con más jugo: cámaras con
   `conJugo`, efectos de pantalla en `sobre` y confeti del cierre en `encima`), las pocas piezas 3D en
   `src/tres/jurado2/vNN.js` (reutilizando `src/tres/piezas.js`; exportar `ENCUADRE` si Node pone efectos sobre sus
   nodos) y el proyecto `src/projects/cea-jurado2-NN.mjs` (palabras clave, `lema` del cierre si la última frase no se
   lee sola, marcas de la música, gestos del búho y efectos de sonido).
5. Script `build:cea-jurado2-NN` en `package.json` y `npm run build:cea-jurado2-NN` (con `PYTHON` apuntando al Python
   con numpy, scipy e imageio-ffmpeg).
