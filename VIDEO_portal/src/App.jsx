import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import {
  ProveedorAutenticacionPortal,
  useAutenticacionPortal,
} from "@/contexto/ContextoAutenticacionPortal";
import { RutaProtegidaPortal } from "@/rutas/RutaProtegidaPortal";
import { RutaPorRol } from "@/rutas/RutaPorRol";
import LimiteDeErrores from "@/componentes/comunes/LimiteDeErrores";
import CascaronPortal from "@/componentes/diseno/CascaronPortal";
import IniciarSesionPortal from "@/paginas/IniciarSesionPortal";

// Cada pantalla se pide SOLO cuando se abre. Antes todas venían en el mismo
// paquete: quien entraba a "Mi Expediente" descargaba también el editor de
// Word (TipTap, que pesa lo suyo) y las dos pantallas del asesor, sin usarlas
// nunca. En el móvil, esa espera se nota.
const MiExpediente = lazy(() => import("@/paginas/MiExpediente"));
const MisPagos = lazy(() => import("@/paginas/MisPagos"));
const MisProyectos = lazy(() => import("@/paginas/MisProyectos"));
const ProyectoAsesor = lazy(() => import("@/paginas/ProyectoAsesor"));
const EditorTesisAsesor = lazy(() => import("@/paginas/EditorTesisAsesor"));
const Mensajes = lazy(() => import("@/paginas/Mensajes"));
const MensajesAsesor = lazy(() => import("@/paginas/MensajesAsesor"));
const MiCuenta = lazy(() => import("@/paginas/MiCuenta"));
const Cursos = lazy(() => import("@/paginas/Cursos"));

/** Pantalla de espera mientras baja el código de la sección. */
function Cargando() {
  return (
    <div className="flex flex-1 items-center justify-center py-16">
      <Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Cargando" />
    </div>
  );
}

/** Pantalla inicial según el rol: el cliente ve su expediente, el asesor su cartera. */
function RedireccionInicial() {
  const { usuario } = useAutenticacionPortal();
  if (usuario?.rol === "ROLE_ADVISOR") {
    return <Navigate to="/asesor" replace />;
  }
  return <Navigate to="/expediente" replace />;
}

/**
 * Enrutado del Portal.
 *
 * Rutas públicas: /ingresar
 * Cliente: /expediente, /mensajes, /cuenta
 * Asesor: /asesor, /asesor/:proyectoId, /cuenta
 *
 * IMPORTANTE: ocultar rutas aqui es solo UX. La seguridad real la aplica el
 * backend en cada endpoint del portal (JWT + rol ROLE_CLIENT / ROLE_ADVISOR).
 */
export default function App() {
  return (
    <ProveedorAutenticacionPortal>
      <BrowserRouter>
        <Suspense fallback={<Cargando />}>
          <Routes>
            <Route path="/ingresar" element={<IniciarSesionPortal />} />

            {/* El editor de tesis va FUERA del cascaron: necesita todo el ancho y
                todo el alto para el lienzo A4 y los paneles laterales. Trae su
                propia cabecera con el boton de volver. */}
            <Route
              path="/asesor/:proyectoId/editor"
              element={
                <RutaProtegidaPortal>
                  <RutaPorRol roles={["ROLE_ADVISOR"]} destino="/expediente">
                    <LimiteDeErrores>
                      <EditorTesisAsesor />
                    </LimiteDeErrores>
                  </RutaPorRol>
                </RutaProtegidaPortal>
              }
            />

            <Route
              element={
                <RutaProtegidaPortal>
                  <CascaronPortal />
                </RutaProtegidaPortal>
              }
            >
              <Route path="/" element={<RedireccionInicial />} />
              <Route
                path="/expediente"
                element={
                  <RutaPorRol roles={["ROLE_CLIENT"]} destino="/asesor">
                    <MiExpediente />
                  </RutaPorRol>
                }
              />
              <Route
                path="/pagos"
                element={
                  <RutaPorRol roles={["ROLE_CLIENT"]} destino="/asesor">
                    <MisPagos />
                  </RutaPorRol>
                }
              />
              <Route
                path="/mensajes"
                element={
                  <RutaPorRol roles={["ROLE_CLIENT"]} destino="/asesor">
                    <Mensajes />
                  </RutaPorRol>
                }
              />
              <Route
                path="/asesor"
                element={
                  <RutaPorRol roles={["ROLE_ADVISOR"]} destino="/expediente">
                    <MisProyectos />
                  </RutaPorRol>
                }
              />
              <Route
                path="/asesor/mensajes"
                element={
                  <RutaPorRol roles={["ROLE_ADVISOR"]} destino="/expediente">
                    <MensajesAsesor />
                  </RutaPorRol>
                }
              />
              <Route
                path="/asesor/:proyectoId"
                element={
                  <RutaPorRol roles={["ROLE_ADVISOR"]} destino="/expediente">
                    <ProyectoAsesor />
                  </RutaPorRol>
                }
              />
              <Route
                path="/cursos"
                element={
                  <RutaPorRol roles={["ROLE_CLIENT"]} destino="/asesor">
                    <Cursos />
                  </RutaPorRol>
                }
              />
              <Route path="/cuenta" element={<MiCuenta />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ProveedorAutenticacionPortal>
  );
}
