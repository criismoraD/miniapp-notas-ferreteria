# Videos promocionales · Manos a la Obra (9:16)

Videos verticales con motion graphics para redes sociales (Reels / TikTok / Shorts / Estados).
Todo es **código**: la interfaz de la app, el personaje, los íconos y las transiciones se dibujan
en vectores; la música y los efectos se sintetizan; solo la locución viene de TTS.

| Video | Archivo | Duración |
|---|---|---|
| **Tutorial "Así funciona"** | [`export/manos-a-la-obra_tutorial_38s_9x16.mp4`](export/manos-a-la-obra_tutorial_38s_9x16.mp4) | 38.1 s |
| **Anuncio** | [`export/manos-a-la-obra_anuncio_30s_9x16.mp4`](export/manos-a-la-obra_anuncio_30s_9x16.mp4) | 30.9 s |

Ambos: 1080×1920, 30 fps, H.264 High + AAC 48 kHz, −14 LUFS / ≤ −1.2 dBTP.

## Tutorial "Así funciona" (38 s)

Usa como logo el **ícono real de la app** (robot asistente, `res/drawable-xxxhdpi/ic_launcher_foreground.png`)
y recorre los flujos reales de `MainActivity.java`:

| Tiempo | Paso | Lo que se ve | Locución |
|---|---|---|---|
| 0–3.8 s | Intro | Se toca el ícono en la pantalla de inicio de Android → splash → Inicio | «Así funciona Manos a la Obra.» |
| 3.8–10.4 s | 1 · Agrega productos con una foto | Inventario → **Foto con IA** → cámara → «Procesando con IA…» → **Revisar producto** con foto mejorada (IA · FOTO MEJORADA), nombre, precio sugerido, categoría y descripción → stock → Guardar | «Primero, agrega tus productos con una foto: la inteligencia artificial completa sus datos.» |
| 10.4–17.2 s | 2 · Lee la lista de tu cliente | **Leer notas o listas** abre la cámara → «Leyendo tu nota con IA…» → «Podemos darle (3)» + «algo parecido» (llave francesa → Llave inglesa) → Añadir al carrito | «¿Un cliente trae su lista escrita a mano? Tómale foto, y la aplicación encuentra cada producto.» |
| 17.2–24.7 s | 3 · Registra ventas hablando | **Registrar hablando** → «Cuéntame tu venta» → dictado → «Anoté tu venta» (2 martillo de uña, 2 alicate universal · S/ 121.00) | «Para vender, solo habla.» **Don José:** «Vendí dos martillos y dos alicates.» «¡Y la venta queda lista!» |
| 24.7–29.2 s | 4 · Cobra y comparte la boleta | Cobro (Efectivo, recibido S/ 150.00, vuelto S/ 29.00) → «Generando boleta…» → Boleta B001-000125 → Compartir PDF | «Cobra como prefieras, y comparte la boleta en PDF.» |
| 29.2–33.2 s | 5 · Stock y ventas | Inventario: martillo 8 → 6 y alicate 7 → 5 · Ventas de hoy S/ 94.00 → S/ 215.00 | «El stock se descuenta solo, y ves tus ventas del día.» |
| 33.2–38.1 s | Cierre | Ícono + nombre + «Tu ferretería, en tu celular» + botón «Escríbenos por WhatsApp» | «Manos a la Obra. ¡Escríbenos por WhatsApp!» |

La frase de Don José se eligió para que el dictado clásico (`matchProducts`) la procese igual que en la app
real (misma cantidad para ambos productos y nombres de más de 4 letras).

## Anuncio (30 s)

| Tiempo | Escena | Locución |
|---|---|---|
| 0–4 s | Cuaderno de ventas que no cuadra, Don José frustrado | **Don José:** «¡Uy, otra vez no me cuadran las cuentas!» |
| 4–7.5 s | Logo, «Tu ferretería en tu celular», pantalla de Inicio | Con Manos a la Obra, tu ferretería cabe en tu celular. |
| 7.5–15.5 s | Venta por voz: transcripción, ítems y total | Registra tus ventas solo hablando. **Don José:** «Tres martillos de uña y dos cajas de clavos.» ¡Y listo, el total al instante! |
| 15.5–20 s | Foto de la lista escrita a mano + lectura con IA | Tómale foto a tu lista escrita a mano, y la inteligencia artificial la lee por ti. |
| 20–25 s | Cobro (Yape, Plin, efectivo + vuelto) y reporte del día | Cobra con Yape, Plin o efectivo, y revisa cuánto vendiste hoy. |
| 25–30.9 s | Cierre de marca + botón «Escríbenos por WhatsApp» | Manos a la Obra: vende más, anota menos. ¡Escríbenos por WhatsApp! |

## Cómo regenerarlos

Requisitos: Node 18+ y Python 3.10+ con `numpy scipy imageio-ffmpeg` (ffmpeg con librubberband
viene incluido en `imageio-ffmpeg`).

```bash
cd video
npm install
pip install numpy scipy imageio-ffmpeg
PYTHON=python3 npm run build:tutorial   # o build:anuncio, o build (ambos)
```

Pasos individuales (`--project anuncio|tutorial`, por defecto `anuncio`):

| Comando | Qué hace |
|---|---|
| `python tools/audio_prep.py --project tutorial` | Recorta y ubica las locuciones (`assets/audio/raw/`) en la grilla de 120 BPM → `build/<proyecto>/voice.wav` y `timeline.json` (marcas por palabra y envolventes para el lip-sync) |
| `node src/render.mjs --project tutorial --cues` | Genera `build/<proyecto>/cues.json` (momento exacto de cada efecto de sonido) |
| `python tools/audio_mix.py --project tutorial` | Sintetiza música + efectos, ducking bajo la voz, limitador y normalización → `mix_master.wav` |
| `node src/render.mjs --project tutorial` | Dibuja los fotogramas y los codifica con ffmpeg → `export/…mp4` |
| `node src/render.mjs --project tutorial --stills 4.2,12.6` | Fotogramas PNG de control en `build/<proyecto>/stills/` |
| `node src/render.mjs --project tutorial --from 7 --to 15` | Previsualiza un tramo → `build/<proyecto>/preview.mp4` |

## Estructura

- `src/projects/tutorial.mjs`, `src/projects/anuncio.mjs` — storyboards: tiempos clave derivados de las marcas de la locución, escenas, toques de la mano, transiciones y señales de SFX.
- `src/lib/ui.mjs`, `src/lib/ui2.mjs` — pantallas de la app redibujadas en vectores (Inicio, Inventario, Revisar producto, overlay de IA, dictado, resultado de la lista, Cobro, Boleta, Compartir, Ventas, launcher de Android) con la paleta de `colors.xml` y los íconos de `res/drawable`.
- `src/lib/phone.mjs` — maqueta del teléfono · `donjose.mjs` — personaje con lip-sync · `paper.mjs` — cuaderno y lista a mano · `fx.mjs` — fondos, confeti, transiciones · `kinetic.mjs` — tipografía cinética · `draw.mjs` — primitivas, ícono de la app y mano de tutorial.
- `tools/audio_prep.py`, `tools/audio_mix.py` — audio (configuración por proyecto). `tools/analyze_audio.py`, `tools/sheet.py` — utilidades de revisión.
- `assets/img/brocha_*.jpg` — foto de producto (tomada "con el celular") y su versión de catálogo, generadas para la demo del paso 1.

Fuentes: Poppins, Roboto y Caveat (SIL OFL, vía `@fontsource`). Fotos de producto y patrón: `app/src/main/res/drawable-nodpi/`.
Los botones de WhatsApp usan un ícono genérico de chat (sin logotipos de terceros).
