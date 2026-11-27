// Reparto de los videos 3 a 10 de «El jurado pregunta – Nivel 2»: personas distintas en cada video (pedido del
// cliente: «varía a las personas, sobre todo al tesista»). Las fichas del video 1 (tesista, presidente, secretaria,
// vocal) y del video 2 (tesista2, presidenta, secretario, vocal2) están en src/lib/cea/personas.mjs; aquí se arman
// las nuevas con los mismos peinados y otros colores, tonos de piel, lentes y ropa.
import { FICHAS } from '../personas.mjs';

const PIEL = {
  claro: { piel: '#EBC0A1', pielS: '#CA987B', pielL: '#F7D6BD', labio: '#B26F5E' },
  trigueno: { piel: '#D49C7A', pielS: '#B07A5A', pielL: '#E8B694', labio: '#A8574C' },
  canela: { piel: '#C68B66', pielS: '#A06A4C', pielL: '#DCA27C', labio: '#9C5546' },
  moreno: { piel: '#93623F', pielS: '#764A2D', pielL: '#AC7A55', labio: '#6E3A2C' },
  oscuro: { piel: '#7A4E33', pielS: '#5E3A24', pielL: '#93664A', labio: '#5A2E22' },
};
const ELLA = { pestanas: true, cejaW: 3.8, corbata: null, hombros: 0.9 };
const casa = (F, saco, sacoS, camisa = '#F4F6FA') => ({ ...F, sueter: true, saco, sacoS, camisa });

// ------------------------------------------------------------------ tesistas (uno por video)
const T3 = { ...PIEL.trigueno, pelo: 'rizado', peloC: '#2A1C14', peloL: '#4E392C', ojos: '#2A1A12', lentes: '#1F2633',
  saco: '#4A5568', sacoS: '#333B4A', camisa: '#DCEBFA', corbata: '#2F5C8F', corbataS: '#1E3F66', hombros: 1.0 };
const T4 = { ...PIEL.canela, ...ELLA, pelo: 'melena', peloC: '#1A1214', peloL: '#3B2A2C', ojos: '#2A1A12', aretes: '#E2B65C',
  saco: '#8C2F4B', sacoS: '#66203A', camisa: '#FBF8F2' };
const T5 = { ...PIEL.moreno, pelo: 'corto', peloC: '#151012', peloL: '#35292B', ojos: '#1E120C',
  saco: '#1F5FB8', sacoS: '#174A8F', camisa: '#F4F6FA', corbata: '#C89B3C', corbataS: '#94702A', hombros: 1.04 };
const T6 = { ...PIEL.claro, ...ELLA, pelo: 'mono', peloC: '#5A3A22', peloL: '#8A6040', ojos: '#3A2418', lentes: '#20242C', aretes: '#E2B65C',
  saco: '#2E7D7A', sacoS: '#1F5C5A', camisa: '#FBF8F2' };
const T7 = { ...PIEL.claro, pelo: 'barba', peloC: '#6B4A2E', peloL: '#94704C', ojos: '#3A2A20', barba: '#6A4A30',
  saco: '#1F2A44', sacoS: '#141C30', camisa: '#FFFFFF', corbata: '#8C2436', corbataS: '#5E1624', hombros: 1.02 };
const T8 = { ...PIEL.oscuro, ...ELLA, pelo: 'coleta', peloC: '#120C0C', peloL: '#33262A', ojos: '#1E120C', aretes: '#E2B65C',
  saco: '#C9973F', sacoS: '#A67A2C', camisa: '#FBF8F2' };
const T9 = { ...PIEL.canela, pelo: 'corto', peloC: '#2B1B12', peloL: '#4A3326', ojos: '#2A1A12', lentes: '#5A3A22',
  saco: '#556B2F', sacoS: '#3E4F22', camisa: '#F4F6FA', corbata: '#C89B3C', corbataS: '#94702A', hombros: 1.0 };
const T10 = { ...PIEL.moreno, ...ELLA, pelo: 'rizado', peloC: '#1C1210', peloL: '#3E2C26', ojos: '#1E120C', aretes: '#F2EEE6',
  saco: '#0F3D6E', sacoS: '#0A2B50', camisa: '#FBF8F2' };

export const TESISTAS = {
  3: { tesista: T3, casa: casa(T3, '#3E7D6A', '#2C5E4F') },
  4: { tesista: T4, casa: casa(T4, '#C9973F', '#A67A2C', '#FBF8F2') },
  5: { tesista: T5, casa: casa(T5, '#6B7280', '#4B5563') },
  6: { tesista: T6, casa: casa(T6, '#C77D8E', '#A15F70', '#FBF8F2') },
  7: { tesista: T7, casa: casa(T7, '#3B6FB6', '#2B548C') },
  8: { tesista: T8, casa: casa(T8, '#5FA48F', '#457F6E', '#FBF8F2') },
  9: { tesista: T9, casa: casa(T9, '#8A5A44', '#6B4434') },
  10: { tesista: T10, casa: casa(T10, '#B05A7A', '#8C4560', '#FBF8F2') },
};

// ------------------------------------------------------------------ jurado (tres nuevos para rotar con los anteriores)
export const JUECES = {
  ...FICHAS,
  // jueza mayor: moño canoso y lentes, saco ciruela
  juezaMono: { ...PIEL.claro, ...ELLA, pelo: 'mono', peloC: '#AEB3BC', peloL: '#E3E6EB', ojos: '#3A2A20', cejasC: '#8C919B',
    lentes: '#3A2A20', aretes: '#F2EEE6', saco: '#5B3A6E', sacoS: '#41294F', camisa: '#F4F6FA', hombros: 0.95 },
  // juez: pelo corto entrecano, lentes, saco gris y corbata vino
  juezLentes: { ...PIEL.moreno, pelo: 'corto', peloC: '#3A3436', peloL: '#7A7476', ojos: '#1E120C', lentes: '#20242C',
    saco: '#5A6270', sacoS: '#40464F', camisa: '#F4F6FA', corbata: '#7A2234', corbataS: '#561624', hombros: 1.06 },
  // jueza: melena castaña, saco verde azulado
  juezaMelena: { ...PIEL.trigueno, ...ELLA, pelo: 'melena', peloC: '#4A2E20', peloL: '#7A5038', ojos: '#2A1A12', aretes: '#E2B65C',
    saco: '#1F6E78', sacoS: '#165159', camisa: '#FBF8F2', hombros: 0.95 },
};
