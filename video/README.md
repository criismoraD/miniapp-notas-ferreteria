# Video promocional · Manos a la Obra (9:16, 30 s)

Anuncio vertical con motion graphics para redes sociales (Reels / TikTok / Shorts / Estados).
Todo es **código**: la interfaz de la app, el personaje, los íconos y las transiciones se dibujan
en vectores; la música y los efectos se sintetizan; solo la locución viene de TTS.

**Resultado:** [`export/manos-a-la-obra_anuncio_30s_9x16.mp4`](export/manos-a-la-obra_anuncio_30s_9x16.mp4)
— 1080×1920, 30 fps, H.264 High + AAC 48 kHz, −14 LUFS / −1.3 dBTP, 30.9 s.

## Guion

| Tiempo | Escena | Locución |
|---|---|---|
| 0–4 s | Cuaderno de ventas que no cuadra, Don José frustrado | **Don José:** «¡Uy, otra vez no me cuadran las cuentas!» |
| 4–7.5 s | Logo, «Tu ferretería en tu celular», pantalla de Inicio | Con Manos a la Obra, tu ferretería cabe en tu celular. |
| 7.5–15.5 s | Venta por voz: transcripción, ítems y total | Registra tus ventas solo hablando. **Don José:** «Tres martillos de uña y dos cajas de clavos.» ¡Y listo, el total al instante! |
| 15.5–20 s | Foto de la lista escrita a mano + lectura con IA | Tómale foto a tu lista escrita a mano, y la inteligencia artificial la lee por ti. |
| 20–25 s | Cobro (Yape, Plin, efectivo + vuelto) y reporte del día | Cobra con Yape, Plin o efectivo, y revisa cuánto vendiste hoy. |
| 25–30.9 s | Cierre de marca + botón «Escríbenos por WhatsApp» | Manos a la Obra: vende más, anota menos. ¡Escríbenos por WhatsApp! |

## Cómo regenerarlo

Requisitos: Node 18+ y Python 3.10+ con `numpy scipy imageio-ffmpeg` (ffmpeg con librubberband
viene incluido en `imageio-ffmpeg`).

```bash
cd video
npm install
pip install numpy scipy imageio-ffmpeg
PYTHON=python3 npm run build      # voz → señales → música/SFX → video final
```

Pasos individuales:

| Comando | Qué hace |
|---|---|
| `npm run audio:prep` | Recorta, ajusta tempo y ubica las locuciones (`assets/audio/raw/`) en la grilla de 120 BPM → `build/voice.wav`, `build/timeline.json` (marcas por palabra y envolventes para el lip-sync) |
| `npm run cues` | Genera `build/cues.json` (momentos exactos de cada efecto de sonido según el storyboard) |
| `npm run audio:mix` | Sintetiza música + efectos, ducking bajo la voz, limitador y normalización → `build/mix_master.wav` |
| `npm run render` | Dibuja los 927 fotogramas y los codifica con ffmpeg → `export/…mp4` |
| `npm run stills -- 4.2,12.6` | Fotogramas PNG de control en `build/stills/` |
| `node src/render.mjs --from 7 --to 15` | Previsualiza un tramo → `build/preview.mp4` |

## Estructura

- `src/scenes.mjs` — storyboard: tiempos clave (derivados de las marcas de la locución), las 6 escenas, transiciones y señales de SFX.
- `src/lib/ui.mjs` — pantallas de la app redibujadas en vectores (Inicio, Venta por voz, Cámara/IA, Cobro, Ventas) con la paleta de `colors.xml` y los íconos de `res/drawable`.
- `src/lib/phone.mjs` — maqueta del teléfono · `donjose.mjs` — personaje con lip-sync · `paper.mjs` — cuaderno y lista a mano · `fx.mjs` — fondos, confeti, transiciones · `kinetic.mjs` — tipografía cinética.
- `tools/audio_prep.py`, `tools/audio_mix.py` — audio. `tools/analyze_audio.py`, `tools/sheet.py` — utilidades de revisión.

Fuentes: Poppins, Roboto y Caveat (SIL OFL, vía `@fontsource`). Fotos de producto y patrón: `app/src/main/res/drawable-nodpi/`.
El botón de WhatsApp usa un ícono genérico de chat (sin logotipos de terceros).
