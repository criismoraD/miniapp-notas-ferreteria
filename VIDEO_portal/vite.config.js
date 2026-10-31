import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

/**
 * Configuración de Vite del PORTAL DEL CLIENTE.
 *
 * Puerto 5174: el backoffice ya ocupa el 5173, y ambos proyectos pueden
 * levantarse al mismo tiempo sin chocar (ver iniciar_portal.ps1).
 *
 * El backend es el MISMO del backoffice (Cea_proyecto/backend), que expone
 * los endpoints del portal bajo el prefijo /portal. El proxy solo es para
 * desarrollo; en produccion se usa VITE_API_BASE_URL (URL publica).
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5174,
    strictPort: true, // falla ruidosamente si el 5174 ya esta ocupado
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
});
