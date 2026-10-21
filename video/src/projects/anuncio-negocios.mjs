// Anuncio para CUALQUIER negocio (misma estructura que el de ferretería):
// la marca dice "tu negocio", la palabra rotativa recorre varios rubros y los
// ejemplos de la app son de una cafetería (venta por voz) y una librería
// (lista de útiles). Fondo con íconos de comercio en lugar de herramientas.
import { makeAnuncio } from './anuncio.mjs';

export const AD_NEGOCIOS = {
  output: 'manos-a-la-obra_anuncio-negocios_35s_9x16.mp4',
  pattern: 'comercio',
  biz: 'negocio',
  // escena 1: el cuaderno de cualquier negocio (ventas sueltas y un fiado)
  nbTitle: 'Ventas · sábado',
  nbLines: ['Venta 1 ............ 85.50', 'Venta 2 ................ 10', 'Fiado Sra. Ana ...... ¿?', 'Venta 3 ................ 75'],
  nbTotal: 'Total:  170.50',
  // escena 2: marca + palabra rotativa sincronizada con el rubro del teléfono
  brandSub: 'La app para tu negocio',
  rotator: [
    { word: 'bodega', biz: 'bodega' },
    { word: 'boutique', biz: 'boutique' },
    { word: 'librería', biz: 'libreria' },
    { word: 'cafetería', biz: 'cafeteria' },
    { word: 'botica', biz: 'botica' },
    { word: 'ferretería', biz: 'ferreteria' },
    { word: 'negocio', biz: 'negocio' },
  ],
  rotStep: 0.2,
  // escena 3: venta por voz en una cafetería (rubro "Venta de Café" de la app)
  biz3: 'cafeteria',
  djWords2: ['“Vendí', 'dos', 'americanos', 'y', 'dos', 'queques”'],
  djAnchors2: (m) => ({ 0: m.vendi, 1: m.dos, 2: m.item1, 3: m.y, 4: m.dos2, 5: m.item2 }),
  item1: (m) => m.item1 + 0.5,
  items3: [
    { img: 'americano', name: 'Americano doble', qty: 2, unit: 8.5 },
    { img: 'queque', name: 'Queque de zanahoria', qty: 2, unit: 8 },
  ],
  // escena 4: lista de útiles en una librería
  list: { title: 'Lista de útiles', items: ['2 cuadernos A4', '1 caja de colores', '3 lápices 2B', '1 tajador'] },
  rows4: [
    { img: 'cuaderno', name: 'Cuaderno A4', qty: 2 },
    { img: 'colores', name: 'Caja de colores x12', qty: 1 },
    { img: 'lapices', name: 'Lápiz 2B', qty: 3 },
    { img: 'tajador', name: 'Tajador con depósito', qty: 1 },
  ],
  camThumb: 'colores',
  // escena 5: cobro y ventas (cafetería)
  biz5: 'cafeteria',
  cash5: { received: 'S/ 50.00', change: 17 },
  sale: { rowName: 'Americanos y queques', rowMeta: '11:02 a. m. · 4 productos · Efectivo' },
  // escena 6: dos negocios distintos en los teléfonos del cierre
  phones6: ['bodega', 'cafeteria'],
};

export const buildStoryboard = (tl) => makeAnuncio(tl, AD_NEGOCIOS);
