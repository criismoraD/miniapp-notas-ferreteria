// Tutorial "Así funciona" para CUALQUIER negocio (misma estructura que el de
// ferretería): cada paso ocurre en una tienda distinta, con su insignia de rubro.
//   Paso 1 → Boutique (alta de un polo con foto + IA)
//   Paso 2 → Librería (lista de útiles escrita a mano)
//   Pasos 3–5 → Cafetería (rubro "Venta de Café" real de la app): venta por voz,
//               cobro con boleta PDF y stock / ventas del día.
// Respeta las reglas reales del dictado (MainActivity.matchProducts): una sola
// cantidad para todos los productos y nombres cuya primera palabra tiene más de
// 4 letras ("americanos" → Americano…, "queques" → Queque…).
import { makeTutorial } from './tutorial.mjs';

const PROD = {
  jean: { img: 'jean', name: 'Jean clásico azul', cat: 'Pantalones', stock: 14, price: 79.9 },
  casaca: { img: 'casaca', name: 'Casaca bomber', cat: 'Casacas', stock: 6, price: 119 },
  zapatillas: { img: 'zapatillas', name: 'Zapatillas blancas', cat: 'Calzado', stock: 9, price: 99 },
  polo: { img: 'poloThumb', name: 'Polo de algodón', cat: 'Polos', stock: 15, price: 25 },
  americano: { img: 'americano', name: 'Americano doble', cat: 'Bebidas', stock: 40, price: 8.5 },
  queque: { img: 'queque', name: 'Queque de zanahoria', cat: 'Pastelería', stock: 18, price: 8 },
  latte: { img: 'latte', name: 'Latte de vainilla', cat: 'Bebidas', stock: 30, price: 12.5 },
};

export const TUT_NEGOCIOS = {
  output: 'manos-a-la-obra_tutorial-negocios_39s_9x16.mp4',
  pattern: 'comercio',
  biz: ['boutique', 'libreria', 'cafeteria', 'cafeteria', 'cafeteria'],
  switches: true,        // cambio de tienda al pasar a otro rubro
  badges: true,          // insignia de rubro junto a "PASO n/5"
  carousel: true,        // rubros alrededor del teléfono en la intro
  outroGlyphs: true,     // fila de rubros en el cierre
  tagline: 'Tu negocio, *en tu celular*',
  p1: {
    photo: 'poloFoto', catalog: 'poloCat', thumb: 'poloThumb',
    fields: { name: 'Polo de algodón', price: '25.00', stock: '15', cat: 'Polos', desc: 'Color mostaza, cuello redondo, talla M' },
    newRow: PROD.polo,
    inv0: [PROD.jean, PROD.casaca, PROD.zapatillas],
  },
  p2: {
    list: { title: 'Lista de útiles', items: ['2 cuadernos A4', '1 caja de colores', '3 lápices 2B', '1 sacapuntas'] },
    rows: [
      { img: 'cuaderno', qty: 2, name: 'Cuaderno A4', stock: 40 },
      { img: 'colores', qty: 1, name: 'Caja de colores x12', stock: 15 },
      { img: 'lapices', qty: 3, name: 'Lápiz 2B', stock: 60 },
    ],
    similar: [{ img: 'tajador', qty: 1, asked: 'sacapuntas', name: 'Tajador', stock: 10 }],
  },
  dj: {
    words: ['Vendí', 'dos', 'americanos', 'y', 'dos', 'queques'],
    lines: [[0, 1, 2], [3, 4, 5]],
    times: (m) => [m.vendi, m.dos, m.item1, m.item1 + 0.66, m.dos2, m.item2],
  },
  sale: {
    lines: ['• 2 americano doble', '• 2 queque de zanahoria'],
    total: 33, received: 'S/ 50.00', change: 17, boleta: 'B001-000126',
    pdfLines: [['2 Americano doble', '17.00'], ['2 Queque zanahoria', '16.00']],
    rowName: 'Americanos y queques',
  },
  p5: {
    rows: [
      { ...PROD.americano, stockFrom: 40, stockTo: 38 },
      { ...PROD.queque, stockFrom: 18, stockTo: 16 },
      { ...PROD.latte },
    ],
    callouts: ['Americano  −2', 'Queque  −2'],
  },
};

export const buildStoryboard = (tl) => makeTutorial(tl, TUT_NEGOCIOS);
