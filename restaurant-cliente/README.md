# restaurant-cliente

Aplicación web del lado cliente para un sistema de restaurantes, construida con **Vite**, **React 19**, **TypeScript** y **Tailwind CSS v4**.

> Estado: andamiaje inicial. Por ahora la única pantalla es un placeholder; todavía no hay rutas, estado global ni consumo de API.

## Stack

| Herramienta | Versión |
| --- | --- |
| Vite | 8.x |
| React | 19.x |
| TypeScript | 6.x |
| Tailwind CSS | 4.x |
| ESLint | 10.x |

## Requisitos

- **Node.js** `^20.19.0` o `>=22.12.0` (lo exige Vite 8)
- **npm**

## Puesta en marcha

```bash
npm install
npm run dev
```

El servidor de desarrollo queda disponible en <http://localhost:5173>.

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
├── public/            # Archivos servidos tal cual en la raíz del sitio (/favicon.svg)
├── src/
│   ├── main.tsx       # Punto de entrada: monta <App /> dentro de #root
│   ├── App.tsx        # Componente raíz
│   ├── index.css      # Import de Tailwind
│   └── assets/        # Recursos importados desde el código (los procesa Vite)
├── eslint.config.js   # ESLint flat config
├── vite.config.ts     # Plugins de Vite
└── tsconfig*.json     # Base + configuración para app y para node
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
