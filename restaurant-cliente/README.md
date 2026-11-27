# restaurant-cliente

Aplicación web del lado cliente para un sistema de restaurantes, construida con **Vite**, **React 19**, **TypeScript** y **Tailwind CSS v4**.

> Estado: en desarrollo. El panel lista y gestiona las órdenes pendientes (tiempo de entrega y marcado como lista), muestra el menú, permite crear platillos y cambiar su disponibilidad; todo sincronizado con Firestore en tiempo real.

## Stack

| Herramienta | Versión |
| --- | --- |
| Vite | 8.x |
| React | 19.x |
| TypeScript | 6.x |
| Tailwind CSS | 4.x |
| ESLint | 10.x |

## Requisitos

- **Node.js** `>=22.22.0` (lo exige react-router 8; Vite 8 por sí solo pide `^20.19.0 || >=22.12.0`)
- **npm**

## Puesta en marcha

```bash
npm install
cp .env.example .env          # macOS / Linux / Git Bash
Copy-Item .env.example .env   # Windows PowerShell
npm run dev
```

El servidor de desarrollo queda disponible en <http://localhost:5173>.

## Variables de entorno

La configuración de Firebase se toma de variables de entorno con prefijo `VITE_`. Vite las inyecta en el bundle en tiempo de build, así que **cambiarlas requiere reiniciar el servidor de desarrollo**.

| Variable | Descripción |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | API key del proyecto web |
| `VITE_FIREBASE_AUTH_DOMAIN` | Dominio de autenticación |
| `VITE_FIREBASE_PROJECT_ID` | ID del proyecto |
| `VITE_FIREBASE_STORAGE_BUCKET` | Bucket de Storage |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender ID de Cloud Messaging |
| `VITE_FIREBASE_APP_ID` | ID de la app web |
| `VITE_FIREBASE_MEASUREMENT_ID` | ID de medición (opcional, solo Analytics) |

`.env` está ignorado por git. `.env.example` sí se versiona y sirve de plantilla. Si falta alguna variable obligatoria, la app falla al arrancar con un mensaje que indica cuál falta.

> Aclaración: el `apiKey` de Firebase web **no es un secreto**. La seguridad depende de las reglas de Firestore y de los dominios autorizados, no de ocultar este valor. Las variables de entorno acá sirven para separar entornos (dev/staging/prod), no para proteger credenciales.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con HMR. |
| `npm run build` | Chequeo de tipos (`tsc -b`) y build de producción en `dist/`. |
| `npm run preview` | Sirve localmente el resultado del build. |
| `npm run lint` | Ejecuta ESLint sobre todo el proyecto. |

## Estructura

```
.
├── public/                    # Archivos servidos tal cual (favicon.ico y PNG)
├── src/
│   ├── main.tsx               # Punto de entrada: monta <App /> dentro de #root
│   ├── App.tsx                # Rutas y layout general
│   ├── index.css              # Import de Tailwind
│   ├── components/
│   │   ├── paginas/           # Ordenes, Menu y NuevoPlatillo
│   │   └── ui/                # Sidebar, tarjetas, spinner, error boundary
│   ├── firebase/              # Configuración, contexto y singleton de Firebase
│   └── utils/                 # Compresión de imágenes y pluralización
├── eslint.config.js           # ESLint flat config
├── vite.config.ts             # Plugins de Vite
└── tsconfig*.json             # Base + configuración para app y para node
```

## Estilos

Tailwind CSS v4 se integra mediante el plugin oficial de Vite. **No existen `tailwind.config.js` ni `postcss.config.js`**: en v4 la configuración vive en CSS.

```css
/* src/index.css */
@import "tailwindcss";
```

El plugin `@tailwindcss/vite` está registrado en `vite.config.ts`. Para personalizar tokens (colores, tipografías, breakpoints) se usa el bloque `@theme` dentro del CSS, no un archivo JavaScript.

## React Compiler

El proyecto compila componentes con React Compiler a través de `@rolldown/plugin-babel`, configurado en `vite.config.ts`. Esto significa que en la mayoría de los casos **no hace falta memoizar manualmente** con `useMemo` / `useCallback` / `React.memo`. A cambio, tiene impacto en los tiempos de desarrollo y de build.

## Linting

Configuración flat de ESLint con las reglas recomendadas de TypeScript, `eslint-plugin-react-hooks` y `eslint-plugin-react-refresh`. `dist/` queda excluido vía `globalIgnores`.

## Control de versiones

El repositorio tiene un `.gitignore` en la raíz con las reglas compartidas (SO, editores, `.env`, logs) y este proyecto conserva el suyo, generado por Vite. Al agregar nuevas aplicaciones al monorepo, cada una debe mantener su propio `.gitignore`.
