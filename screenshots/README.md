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

## Selector de Rubro de Negocio (☕ Café Don José / 🔨 Ferretería)

Junto al selector de tema se incorporó un selector de rubro (botón **☕ / 🔨** en el encabezado) que permite alternar el giro completo del negocio en tiempo real:

1. **Ferretería "Manos a la Obra"**: Catálogo de 15 productos ferreteros (martillos, taladros, tornillos, amoladoras, etc.), patrón de herramientas y asistente Gemini Live especializado en stock ferretero y lectura de proformas.
2. **Venta de Café y Cafetería "Café Don José"**: Catálogo completo de 15 productos gourmet con fotos de estudio en `drawable-nodpi/` (Bourbon, Geisha de Altura, Espresso Blend, Cold Brew, Cappuccino, V60, Prensa Francesa, Croissants, etc.), categorías cafetaleras (`Café en Grano`, `Café Molido`, `Bebidas`, `Cafeteras`, `Pastelería`, `Insumos`), patrón de granos de café y asistente Gemini Live barístico adaptado a comandas, notas y pedidos de café.

Persistencia aislada: cada rubro conserva sus productos, ventas, stock y configuraciones de forma independiente en SharedPreferences (`"ferreteria"` vs `"negocio_cafe"`).

Capturas del rubro Cafetería & Venta de Café:

- [Inicio Café — resumen de comandas y accesos](cafe-01-inicio.png)
- [Inventario Café — catálogo gourmet con fotos reales e insumos](cafe-02-inventario.png)
- [Ventas Café — comandas del día y facturación semanal](cafe-03-ventas.png)
- [Alta de Producto Café — cámara IA con sugerencias cafetaleras](cafe-04-alta-producto.png)
- [Gemini Live Barista — consulta de stock de café en tiempo real](cafe-05-gemini-live.png)

Para regenerar capturas: `python tools/render_screens.py [suave|clasico|cafe|all]`
