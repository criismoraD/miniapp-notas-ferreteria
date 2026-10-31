# VIDEO · Portal del Cliente — material para el video con agente

Copia de trabajo del frontend real del **Portal del Cliente de GROUP CEA**
(`portal.grupoceaperu.com`), preparada para que un agente produzca el video del
portal con las pantallas, componentes y fondos verdaderos, no recreaciones.

## Origen

| Dato | Valor |
|---|---|
| Repositorio | `GRUPOCEA/CEA-GROUP-SISTEMA-INTEGRAL` (privado) |
| Ruta original | `APP_BACKOFFICE/Cea_proyecto/portal_front` |
| Commit | `03010c8` |
| Versión del portal | V0.14 |
| Copia | 2026-10-31 |

Esta carpeta es un **espejo de solo lectura** para producción audiovisual. El
código canónico sigue en el repositorio del sistema integral; no editar aquí.

## Qué contiene

| Ruta | Qué es |
|---|---|
| `src/paginas/` | Las 10 pantallas del portal (login, expediente, pagos, mensajes, asesor, cursos, cuenta, editor de tesis) |
| `src/componentes/` | Componentes de interfaz: cascarón, chat, baúl de archivos, buscador rápido, editor APA 7 y tarjetas |
| `src/contexto/`, `src/servicios/`, `src/rutas/`, `src/lib/` | Autenticación, llamadas a la API, rutas por rol y utilidades |
| `src/index.css`, `tailwind.config.js` | Paleta y estilos de marca |
| `public/` | Fondos oficiales del portal (`fondo-portal.jpg`, `fondo-portal.webp`, `FONDO_ultrawide_Portal.png`) |
| `README_PORTAL.md` | README original del proyecto |

No se copiaron `node_modules/`, `dist/`, `.env` reales, `functions/` ni logs.

## Pantallas y rutas

| Ruta | Pantalla | Rol |
|---|---|---|
| `/ingresar` | Iniciar sesión (correo/contraseña + Google) | público |
| `/expediente` | Mi Expediente (tesis, avances, baúl de archivos) | tesista |
| `/pagos` | Mis Pagos | tesista |
| `/mensajes` | Mensajes con el asesor | tesista |
| `/cursos` | Cursos del portal | tesista |
| `/cuenta` | Mi Cuenta | ambos |
| `/asesor` | Mis Proyectos (cartera del asesor) | asesor |
| `/asesor/:proyectoId` | Ficha del proyecto | asesor |
| `/asesor/mensajes` | Mensajes del asesor | asesor |
| `/asesor/:proyectoId/editor` | Editor de Tesis APA 7 | asesor |

## Verlo en local

```bash
npm install
npm run dev
```

Abre `http://localhost:5174`. Las pantallas con datos necesitan el backend del
sistema integral (`VITE_API_BASE_URL` en `.env`); para tomas visuales también
se puede usar el despliegue real `https://portal.grupoceaperu.com`.

## Colores de marca

Azul marino `#01255D` y dorado `#9E7024 → #D29D40`, tomados de los logos
oficiales en `public/`.
