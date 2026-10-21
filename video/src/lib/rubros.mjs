// Datos de cada rubro que aparece en los videos. La app real trae dos rubros
// (Ferretería y Venta de Café, ver App.java / MainActivity.storeName()); las
// versiones "para cualquier negocio" muestran además ejemplos de boutique,
// librería, bodega y botica con la misma interfaz.
//
// Campos usados por las pantallas (ui.mjs / ui2.mjs):
//   name, sub        cabecera de la app (nombre de la tienda y rubro)
//   greeting         saludo de Inicio
//   chips            filtros de categoría del inventario
//   dictExample      ejemplo del diálogo "Cuéntame tu venta"
//   salesRow2        segundo movimiento de "Tus ventas" [nombre, detalle, monto]
//   label, glyph     insignia del rubro en los videos (glyphs.mjs)
export const RUBROS = {
  ferreteria: {
    key: 'ferreteria', label: 'Ferretería', glyph: 'martillo',
    name: 'Manos a la Obra', sub: 'Ferretería · Chiclayo', greeting: '¡Hola, Don José!',
    chips: ['Todos', 'Herramientas', 'Eléctricos', 'Fijac…'],
    dictExample: 'Ej.: «Vendí dos martillos y un taladro»',
    salesRow2: ['3 bolsas de cemento', '10:42 a. m. · 3 productos', 75],
  },
  cafeteria: {
    key: 'cafeteria', label: 'Cafetería', glyph: 'taza',
    // textos reales del rubro "Venta de Café" de la app
    name: 'Café Don José', sub: 'Cafetería & Venta de Café · Chiclayo', greeting: '¡Hola, Don José!',
    chips: ['Todos', 'Bebidas', 'Pastelería', 'Café e…'],
    dictExample: 'Ej.: «Vendí dos cappuccinos y un croissant»',
    salesRow2: ['2 lattes y 1 croissant', '10:42 a. m. · 3 productos', 32.5],
  },
  boutique: {
    key: 'boutique', label: 'Boutique', glyph: 'polo',
    name: 'Boutique Ana', sub: 'Ropa y accesorios · Lima', greeting: '¡Hola, Ana!',
    chips: ['Todos', 'Polos', 'Pantalones', 'Casac…'],
    dictExample: 'Ej.: «Vendí dos polos y un jean»',
    salesRow2: ['1 casaca bomber', '10:42 a. m. · 1 producto', 119],
  },
  libreria: {
    key: 'libreria', label: 'Librería', glyph: 'libro',
    name: 'Librería Lucía', sub: 'Útiles y papelería · Lima', greeting: '¡Hola, Lucía!',
    chips: ['Todos', 'Cuadernos', 'Escritura', 'Arte…'],
    dictExample: 'Ej.: «Vendí dos cuadernos y un lápiz»',
    salesRow2: ['Útiles escolares', '10:42 a. m. · 6 productos', 48.5],
  },
  bodega: {
    key: 'bodega', label: 'Bodega', glyph: 'canasta',
    name: 'Bodega Doña Rosa', sub: 'Abarrotes y bebidas · Lima', greeting: '¡Hola, Doña Rosa!',
    chips: ['Todos', 'Abarrotes', 'Bebidas', 'Lácte…'],
    dictExample: 'Ej.: «Vendí dos gaseosas y un pan»',
    salesRow2: ['Abarrotes del día', '10:42 a. m. · 7 productos', 64],
  },
  botica: {
    key: 'botica', label: 'Botica', glyph: 'botica',
    name: 'Botica San Martín', sub: 'Farmacia y cuidado · Lima', greeting: '¡Hola, Martín!',
    chips: ['Todos', 'Farmacia', 'Cuidado', 'Bebé…'],
    dictExample: 'Ej.: «Vendí dos alcoholes y un jabón»',
    salesRow2: ['Cuidado personal', '10:42 a. m. · 4 productos', 38],
  },
  // genérico: "tu negocio" (cierre de la palabra rotativa del anuncio)
  negocio: {
    key: 'negocio', label: 'Tu negocio', glyph: 'tienda',
    name: 'Mi negocio', sub: 'Cualquier rubro · Perú', greeting: '¡Hola, emprendedor!',
    chips: ['Todos', 'Productos', 'Servicios', 'Ofert…'],
    dictExample: 'Ej.: «Vendí dos unidades de…»',
    salesRow2: ['Venta del mediodía', '10:42 a. m. · 3 productos', 54],
  },
};

/** Orden de los rubros en carruseles y palabras rotativas. */
export const RUBROS_CARRUSEL = ['bodega', 'boutique', 'libreria', 'cafeteria', 'botica', 'ferreteria'];
