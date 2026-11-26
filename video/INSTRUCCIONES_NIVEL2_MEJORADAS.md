# «El jurado pregunta: ¿qué responderías? – Nivel 2» · instrucciones mejoradas

Versión de trabajo de `INSTRUCIONES_NUEVAS.pdf`. **La idea principal no cambia**: videos verticales educativos en los
que el jurado hace una pregunta difícil de la sustentación y se muestra una respuesta modelo clara, con estética 3D en
azul marino y dorado y el búho de GROUP CEA como presentador. Lo nuevo son reglas concretas para producir los 10 videos
con el mismo nivel y en menos tiempo, a partir de lo aprendido en el video 1.

## 1. Formato

| | |
|---|---|
| Lienzo | 9:16 · 1080×1920 · 30 fps · MP4 H.264 + AAC, −14 LUFS |
| Paleta | azul marino `#0B2E59` (fondos), dorado `#C89B3C` / `#F2C96A` (acentos, claves), blanco (texto) |
| Tipografía | Montserrat (700–900 en titulares y subtítulos, 600 en notas) |
| Estética | escenario 3D (three.js): fondo azul con viñeta, piso con grilla dorada, polvo y trazos de luz, objetos académicos con volumen (libros, tesis, fichas, lupa, gráficos, micrófono, escudos, flechas y arcos de luz) |
| Personajes | sin personas: los autores son tarjetas sin rostro. El único personaje es **el búho 3D** |
| Marca | logo oficial de GROUP CEA, WhatsApp 997 489 442 y grupoceaperu.com en el cierre |

## 2. Duración: elegir antes de grabar

El PDF pide 25–30 s, pero sus guiones tienen 75–95 palabras. A un ritmo natural y sin apuro (como pide el mismo PDF),
eso son **40–45 s**. Hay dos caminos y hay que elegir uno por video:

- **Guion completo → 40–45 s** (dentro de la norma de GROUP CEA de 25–45 s). Es lo que se hizo en el video 1.
- **Corte a 25–30 s** → guion de 55–65 palabras: una sola frase de gancho, la información útil en una frase y las dos
  respuestas modelo resumidas (máximo 20 palabras cada una), sin tocar las preguntas del jurado.

Nunca se acelera la voz para «meter» el texto: las respuestas modelo van más pausadas que el resto.

## 3. Estructura (8 tiempos) y qué se ve

| Tiempo | Voz | En pantalla | Regla |
|---|---|---|---|
| 1. Gancho | 1–2 frases con energía | objeto que se transforma desde el **fotograma 0** (pila de libros, alerta «!», lupa) | el gancho se ve y se oye en el primer segundo |
| 2. Introducción | qué vas a aprender | el objeto central se abre o se acerca (tesis → capítulo) | corte con destello o barrido |
| 3. Información útil | el concepto clave | 2–3 piezas que se conectan (tríada, flechas, arcos con punto viajero) | cada pieza entra con su palabra |
| 4. Pregunta 1 | «Supongamos que te preguntan…» | etiqueta «PREGUNTA DEL JURADO · 1», un «?» 3D, luz cenital | **no** mostrar la respuesta todavía |
| 5. Respuesta 1 | «Puedes decir: …» (más lento) | tarjeta RESPUESTA MODELO abajo + ilustración arriba | la tarjeta se queda completa toda la respuesta |
| 6. Pregunta 2 | repregunta del jurado | etiqueta «PREGUNTA DEL JURADO · 2», piezas en duda | igual que la pregunta 1 |
| 7. Respuesta 2 | «Responde: …» (más lento) | tarjeta + criterios con visto (✓) | claves en dorado |
| 8. Llamado a la acción | «Guarda este video y prepárate…» + «CEA EXPLICA» | marcador «guardar» y cierre de marca | breve y ligado al aprendizaje |

## 4. Ritmo visual

- Un cambio visible cada **2–3 s**, siempre amarrado a una palabra de la voz (las marcas por palabra de
  `timeline.json`): entra una pieza, la cámara se acerca o gira, algo se ilumina o se marca.
- Movimientos permitidos: acercamiento lento continuo, barrido lateral, subida, giro corto alrededor del objeto, corte
  con destello dorado. Nada queda quieto: si no pasa nada, la cámara deriva o los objetos flotan.
- Efectos con medida: anillos de pulso, brillo en el objeto clave, partículas lentas. Sin parpadeos ni sacudidas largas.
- Los objetos no se salen del cuadro ni quedan debajo de los textos (subtítulos arriba, tarjeta abajo).

## 5. Textos en pantalla

- **Subtítulos karaoke** en la franja superior (17–23 % de la altura), de 2 a 5 palabras por trozo, sin cortar en
  palabras como «de», «la» o «tu». La palabra que suena se ve blanca y un poco más grande; las que vienen, tenues. Las
  **palabras clave** van en dorado dentro de un recuadro de selección con tiradores.
- **Etiqueta «PREGUNTA DEL JURADO · n»** con micrófono mientras se formula la pregunta.
- **Tarjeta «RESPUESTA MODELO»**: el texto completo, entre comillas, queda en pantalla toda la respuesta; se ilumina con
  la voz y resalta 4–5 claves. Siempre lleva la nota **«Respuesta orientativa: adáptala a tu investigación real.»**
- Durante las respuestas no hay subtítulos aparte: la tarjeta cumple esa función.
- Márgenes internos amplios en tarjetas y píldoras (el texto nunca toca el borde).

## 6. El búho (presentador 3D)

- Es la mascota de GROUP CEA en 3D: azul, con lentes y plumón claro; se pone el birrete en el cierre.
- Posición: abajo a la derecha; **abajo a la izquierda y más pequeño** en las respuestas (para no tapar la tarjeta);
  al centro en el cierre. Entra y sale con un rebote corto.
- Habla con la voz (pico sincronizado), parpadea y se balancea suave. Cambia de expresión con **cambio seco** (nunca con
  fundido): sorprendido o serio en el gancho, curioso en las preguntas, confiado o feliz en las respuestas, guiño en el
  llamado a la acción.
- Gestos en las palabras clave: señala hacia la pieza que se nombra, piensa (ala al mentón) durante las preguntas,
  pequeño salto en la idea principal, alas abiertas con «CEA EXPLICA».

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
- [ ] Cierre con logo, «CEA EXPLICA», WhatsApp y web.
- [ ] Audio a −14 LUFS, voz clara por encima de la música.

## 11. Producir los videos 2 a 10

1. Guion del PDF (o el corte de 25–30 s) en `tools/explica_seg.py` → `JURADO2[NN]` (bloques `s1_gancho` … `s8_cta`).
2. Toma de voz con `voice-02` en `assets/audio/raw/jurado2_NN.wav` y `python tools/explica_seg.py cea-jurado2-NN`.
3. Tempo en `tools/audio_prep.py` (`JURADO2_TEMPO[NN] = (general, respuestas)`) y `python tools/audio_prep.py --project cea-jurado2-NN`.
4. Sets 3D en `src/tres/jurado2/vNN.js` (reutilizando `src/tres/piezas.js`) y proyecto `src/projects/cea-jurado2-NN.mjs`
   (palabras clave, gestos del búho y efectos).
5. Script `build:cea-jurado2-NN` en `package.json` y `npm run build:cea-jurado2-NN` (con `PYTHON` apuntando al Python
   con numpy, scipy e imageio-ffmpeg).
