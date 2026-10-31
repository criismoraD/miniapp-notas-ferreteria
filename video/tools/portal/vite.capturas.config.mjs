// Configuración de Vite SOLO para capturar pantallas del Portal del Cliente (VIDEO_portal, que no se modifica).
//
//   cd ../VIDEO_portal && VITE_API_BASE_URL=http://127.0.0.1:8000 npx vite --config ../video/tools/portal/vite.capturas.config.mjs
//
// Igual que la del portal (React + alias @ → src, puerto 5174) más un arreglo en memoria: en la copia V0.14,
// «Mi Expediente» llama a useMemo después de los return de carga/error y React falla al llegar los datos
// («Rendered more hooks than during the previous render»). El plugin mueve ese useMemo antes de los return al
// servir el archivo; el código del portal en el repositorio queda intacto.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PORTAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../VIDEO_portal');
const requirePortal = createRequire(path.join(PORTAL, 'package.json'));
const react = (await import(pathToFileURL(requirePortal.resolve('@vitejs/plugin-react')).href)).default;

function arregloHooksMiExpediente() {
  const INI = '  const diasRestantes = useMemo(() => {';
  const FIN = '  }, [expediente?.fecha_limite]);\n';
  const ANCLA = '  if (cargando) {';
  return {
    name: 'arreglo-hooks-mi-expediente',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replace(/\\/g, '/').endsWith('/src/paginas/MiExpediente.jsx')) return null;
      const a = code.indexOf(INI);
      const b = a >= 0 ? code.indexOf(FIN, a) : -1;
      if (a < 0 || b < 0 || code.indexOf(ANCLA) < 0 || code.indexOf(ANCLA) > a) return null;
      const bloque = code.slice(a, b + FIN.length);
      const sin = code.slice(0, a) + code.slice(b + FIN.length);
      return { code: sin.replace(ANCLA, `${bloque}\n${ANCLA}`), map: null };
    },
  };
}

/**
 * «Borrador de avance» (editor + Mejorar con IA + Transcribir audio/video) existe en el portal
 * (componentes/comunes/BorradorAvance.jsx, endpoints /api/portal/asistencia-redaccion y /transcribir) y el README lo
 * ubica en Mi Expediente, pero en la copia V0.14 no está montado en ninguna página. Para poder filmarlo se agrega en
 * memoria la ruta /borrador dentro del cascarón del portal.
 */
function rutaBorradorParaCaptura() {
  const IMPORT = 'import IniciarSesionPortal from "@/paginas/IniciarSesionPortal";';
  const ANCLA = '<Route path="/" element={<RedireccionInicial />} />';
  return {
    name: 'ruta-borrador-para-captura',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replace(/\\/g, '/').endsWith('/src/App.jsx') || !code.includes(IMPORT) || !code.includes(ANCLA)) return null;
      return {
        code: code
          .replace(IMPORT, `${IMPORT}\nimport BorradorAvance from "@/componentes/comunes/BorradorAvance";`)
          .replace(ANCLA, `${ANCLA}\n              <Route path="/borrador" element={<div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6"><BorradorAvance /></div>} />`),
        map: null,
      };
    },
  };
}

export default {
  root: PORTAL,
  plugins: [arregloHooksMiExpediente(), rutaBorradorParaCaptura(), react()],
  resolve: { alias: { '@': path.join(PORTAL, 'src') } },
  server: { host: '127.0.0.1', port: 5174, strictPort: true },
};
