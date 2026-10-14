# Vistas previas de diseño

Renders estáticos de referencia a **390 × 844 px**.

## Paleta y estilo actual: "Terracota & Crema" (2026-10-10)

Elegida por el usuario entre 4 propuestas renderizadas (ver
[propuestas/](propuestas/comparativa.png)). Terracota `#C05B36` sobre crema
`#F7F3EE`, placas cacao `#46332B` con acento claro `#F0A987`
(`md_plate_accent`, contraste 6.1:1 en cifras). Estilo Material 3: sin
remaches ni bordes gruesos, tarjetas por elevación/sombra, radios 16-28dp,
campos outlined con hairline y nav con indicador tonal.
La fuente de verdad de los colores es
[`app/src/main/res/values/colors.xml`](../app/src/main/res/values/colors.xml).

Capturas con la paleta acero (generadas por `tools/render_screens.py`, que lee
la paleta directamente de `colors.xml` y usa las fotos reales de
`drawable-nodpi`):

- [Inicio — resumen y accesos](suave-01-inicio.png)
- [Inventario — búsqueda, filtros y productos](suave-02-inventario.png)
- [Ventas — resumen y movimientos](suave-03-ventas.png)
- [Alta de producto con foto IA — campos desplazables y acciones fijas](suave-04-alta-producto.png)
- [Conversación Gemini Live — respuesta destacada y panel de datos](suave-05-gemini-live.png)

Para regenerarlas tras cambiar la paleta: `python3 tools/render_screens.py`
(requiere Pillow).

## Paletas anteriores (histórico)

CAT original (`#FFCD11`/`#111111`) y el intento intermedio en topo marrón
(`#E8B54A`/`#4B4237`), descartado por bajo contraste cálido-cálido.

Renders con el amarillo/negro de alto contraste (`#FFCD11` / `#111111`):

- [Inicio — resumen y accesos](01-inicio.png)
- [Inventario — búsqueda, filtros y productos](02-inventario.png)
- [Ventas — resumen y movimientos](03-ventas.png)
- [Alta de producto con foto IA — campos desplazables y acciones fijas](04-alta-producto.png)
- [Conversación Gemini Live — respuesta destacada y panel de datos](05-gemini-live.png)

Recurso visual incorporado en la app: [patrón repetible de herramientas](../app/src/main/res/drawable-nodpi/patron_ferreteria.png), aplicado con baja intensidad bajo las superficies (recoloreado a la paleta suave).

## Skins de tema (en la app)

La app incluye un selector de tema (botón 🎨 en el encabezado) con dos skins:
**Terracota & Crema** (por defecto) y **Clásico CAT** (amarillo `#FFCD11` +
negro `#111111`). Implementación: `Glass.applySkin()` (roles mutables),
persistencia en `SharedPreferences "ferreteria"/skin` (`App.getSkin/setSkin`),
`MainActivity.applyThemeXml()` recolorea las vistas del XML y `recreate()` al
cambiar. Capturas de ambos skins: `suave-0X-*.png` (terracota) y
`clasico-0X-*.png` (CAT), generadas con `tools/render_screens.py [clasico]`.

## Selector de rubro (en la app)

Además del tema visual, la app tiene un **selector de rubro** (botón ☕ en el
encabezado) que cambia el giro del negocio. Por ahora ofrece dos rubros:
**Ferretería** (por defecto) y **Venta de café**. Al elegir uno:

- Se reemplaza el catálogo de ejemplo y las ventas de la semana por las del
  nuevo rubro (catálogo generado en `MainActivity.seedCatalog()`).
- Se regeneran las imágenes de catálogo del rubro (p. ej. las fotos de café en
  `app/src/main/res/drawable-nodpi/product_cafe_*.jpg`).
- El **botón/asistente de voz** (Gemini Live) cambia su instrucción de sistema
  al nuevo negocio: deja de decir "ferretería" y pasa a "cafetería", y entiende
  el catálogo y las categorías del café. Ver `Rubro.businessPhrase/Noun` y
  `GeminiLiveClient.systemInstruction()`.
- El subtítulo del encabezado ("Ferretería · Chiclayo" / "Venta de café ·
  Chiclayo") y los prompts de IA de lectura de notas/fotos se vuelven
  rubro-aware.

Implementación: persistencia en `SharedPreferences "ferreteria"/rubro`
(`App.getRubro/setRubro`), configuración del rubro en `Rubro.java`, y
`recreate()` al cambiar para volver a sembrar el catálogo. El fondo de pantalla
también es seleccionable por rubro vía `Rubro.patternDrawable()`.

**Nota:** son renders estáticos de referencia, no capturas tomadas desde un APK ejecutándose. El entorno no dispone de Java/JAVA_HOME para compilar ni de un emulador Android.
