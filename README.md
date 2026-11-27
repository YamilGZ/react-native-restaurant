# Restaurant App — sistema de pedidos para restaurantes

Monorepo con dos aplicaciones que comparten un mismo backend en **Firebase / Firestore**:

- **`RestaurantApp`** — app móvil para el **cliente** del restaurante. Permite explorar el menú, armar un pedido y seguir su estado en tiempo real.
- **`restaurant-cliente`** — panel web para el **restaurante**. Recibe los pedidos, define el tiempo de entrega, marca las órdenes como listas y administra el menú.

Todo el flujo está sincronizado en tiempo real: lo que el cliente pide en el teléfono aparece en el panel al instante, y lo que la cocina hace en el panel se refleja en la app sin recargar.

> **Estado:** proyecto funcional de punta a punta. Ambas apps compilan, se ejecutan y comparten la misma base de datos. No incluye autenticación ni reglas de Firestore versionadas (ver [Limitaciones conocidas](#limitaciones-conocidas)).

---

## Cómo funciona

1. El cliente abre la app móvil y navega el menú. Solo se muestran los platillos con `existencia: true`.
2. Agrega platillos al pedido eligiendo una cantidad entre 1 y 10. El carrito vive en memoria.
3. Al confirmar, la app escribe un documento en la colección `ordenes` con `completado: false` y `tiempoentrega: 0`.
4. El panel web, suscrito con `onSnapshot`, muestra la orden pendiente y permite definir el tiempo de entrega (5, 10, 15 o 20 minutos).
5. Al definir el tiempo, el panel guarda `tiempoentrega` y `tiempoinicio` (marca desde cuándo corre el plazo). La app inicia una cuenta regresiva desde ese instante.
6. Cuando el pedido está listo, el restaurante pulsa **Marcar como lista**. El panel guarda `completado: true` y `completadoEn`, y la orden pasa al historial de finalizadas.
7. La app muestra **«ESTA LISTA»** con el detalle de lo pedido. También lo muestra si la cuenta regresiva llega a cero, aunque la cocina todavía no haya marcado la orden.

```
┌──────────────────────┐                              ┌──────────────────────┐
│   App móvil          │                              │   Panel web          │
│   (cliente)          │                              │   (restaurante)      │
└──────────┬───────────┘                              └──────────▲───────────┘
           │  escribe orden          ┌──────────────┐            │
           └────────────────────────▶│  Firestore   │◀───────────┘
           ◀─────────────────────────│  productos   │   lee y actualiza
              escucha estado         │  ordenes     │   estado y menú
                                     └──────────────┘
```

---

## Arquitectura del monorepo

```
react-native-restaurant/
├── README.md
├── Screenshots/                  Capturas de las dos apps
│   ├── web/
│   └── mobile/
│
├── restaurant-cliente/           Panel web — React + Vite + TypeScript
│   ├── public/                   Favicons
│   ├── src/
│   │   ├── components/
│   │   │   ├── paginas/          Ordenes, OrdenesFinalizadas, Menu, NuevoPlatillo
│   │   │   └── ui/               Sidebar, tarjetas, spinner, ErrorBoundary
│   │   ├── firebase/             Configuración, contexto y singleton de Firebase
│   │   ├── hooks/                useOrdenes (suscripción a órdenes)
│   │   ├── utils/                Lectura defensiva, orden, pluralización, alertas, compresión
│   │   ├── App.tsx               Definición de rutas
│   │   └── main.tsx              Entrada: ErrorBoundary + BrowserRouter
│   └── vite.config.ts            React Compiler + Tailwind
│
└── RestaurantApp/                App móvil — React Native CLI
    ├── App.tsx                   Stack de navegación y providers
    ├── android/                  Proyecto Android (Gradle, iconos adaptativos)
    ├── components/ui/            SelectorCantidad, BotonResumen
    ├── context/
    │   ├── firebase/             Menú en tiempo real, carga y error
    │   └── pedidos/              Carrito con useReducer
    ├── firebase/                 Configuración y singleton (usa env.js generado)
    ├── scripts/build-env.js      Convierte .env en env.js
    ├── styles/global.js          Estilos compartidos
    ├── utils/pedido.js           Reglas del carrito (límites, totales, ids)
    └── views/                    NuevaOrden, Menu, DetallePlatillo,
                                  FormularioPlatillo, ResumenPedido, ProgresoPedido
```

### Stack compartido

| Pieza | Versión | Uso |
| --- | --- | --- |
| Firebase JS SDK | 13.4 | Firestore en web y móvil (mismo SDK, sin `react-native-firebase`) |
| React | 19.x | UI de ambas apps |
| Node.js | ≥ 22.22 (web) / ≥ 22.11 (móvil) | Tooling y build |

La app móvil usa el **SDK web de Firebase** (`firebase`), no `@react-native-firebase/*`. Eso mantiene una única forma de leer y escribir datos entre las dos aplicaciones.

---

## Modelo de datos (Firestore)

No requiere índices compuestos: las consultas filtran u ordenan por un solo campo.

### `productos`

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `nombre` | `string` | Nombre del platillo (obligatorio). |
| `precio` | `number` | Precio unitario; admite decimales. |
| `categoria` | `string` | `desayuno`, `comida`, `cena`, `bebida`, `postre` o `ensalada`. |
| `descripcion` | `string` | Texto que se muestra en la tarjeta. |
| `imagen` | `string` | Imagen en **data URL base64** (JPEG), no en Storage. |
| `existencia` | `boolean` | Solo los documentos con `true` aparecen en la app móvil. |

### `ordenes`

| Campo | Tipo | Quién lo escribe | Descripción |
| --- | --- | --- | --- |
| `orden` | `array` | App móvil | Líneas del pedido: `{ id, nombre, descripcion, categoria, precio, cantidad, total }`. `total` es el subtotal de la línea. |
| `total` | `number` | App móvil | Suma de los subtotales. |
| `tiempoentrega` | `number` | Panel web | Minutos de entrega. `0` significa «todavía sin asignar». |
| `tiempoinicio` | `Timestamp` | Panel web | Momento en que la cocina definió el tiempo. Base de la cuenta regresiva. |
| `completado` | `boolean` | Panel web | `false` = pendiente; `true` = lista. |
| `creado` | `Timestamp` | App móvil | `serverTimestamp()` al confirmar el pedido. |
| `completadoEn` | `Timestamp` | Panel web | `serverTimestamp()` al marcarla como lista. |

Notas del contrato entre apps:

- El id del documento lo genera el **cliente** con `doc(collection(db, 'ordenes'))` antes de escribir. Así, si el envío se reintenta, se sobrescribe la misma orden en lugar de duplicarla.
- La app móvil **quita la imagen y el id interno de línea** antes de guardar: la imagen va en base64 y haría superar el límite de 1 MiB por documento de Firestore.
- El panel tolera datos viejos o incompletos: los documentos con formato inválido se omiten y se muestra un aviso, en lugar de romper la pantalla.
- Los documentos anteriores a `tiempoinicio` siguen funcionando: la app usa `creado` como respaldo para la cuenta regresiva.

---

## Panel web — `restaurant-cliente`

Panel de administración para el personal del restaurante. A pesar del nombre del directorio, **no es la vista del comensal**: esa es la app móvil.

### Stack

| Herramienta | Versión | Detalle |
| --- | --- | --- |
| React | 19.3 | Con **React Compiler** vía `@rolldown/plugin-babel` |
| TypeScript | 6.0 | Modo `strict` en `tsconfig.app.json` y `tsconfig.node.json` |
| Vite | 8.3 | Bundler (rolldown) |
| Tailwind CSS | 4.3 | Plugin oficial `@tailwindcss/vite`; sin `tailwind.config.js` |
| React Router | 8.5 | `BrowserRouter`, `Routes` y `Route` |
| Firebase | 13.4 | Firestore en tiempo real |
| Formik + Yup | 2.4 / 1.7 | Formulario de alta y validación |
| SweetAlert2 | 11.26 | Confirmaciones antes de acciones irreversibles |

### Rutas

| Ruta | Pantalla | Función |
| --- | --- | --- |
| `/` | Órdenes | Pendientes, de la más antigua a la más reciente (FIFO). Definir tiempo y marcar como lista. |
| `/ordenes-finalizadas` | Finalizadas | Historial de solo lectura, de la más reciente a la más antigua, con paginación de a 12. |
| `/menu` | Menú | Grilla de platillos; permite cambiar la disponibilidad en un clic. |
| `/nuevo-platillo` | Agregar platillo | Formulario con validación y compresión de imagen. |
| `*` | No encontrado | Página 404 con enlace de vuelta a Órdenes. |

### Funcionalidades

- **Órdenes en tiempo real.** `useOrdenes` centraliza la suscripción a `ordenes` con `where('completado', '==', …)`, valida cada documento, ordena en memoria y se desuscribe al desmontar.
- **Tiempo de entrega.** Se elige entre 5, 10, 15 o 20 minutos. El panel escribe `tiempoentrega` y `tiempoinicio` con `serverTimestamp()`; el botón cambia a **Cambiar tiempo** una vez definido.
- **Marcar como lista.** Pide confirmación con SweetAlert2 y guarda `completado: true` + `completadoEn`. La orden sale de pendientes y entra al historial.
- **Historial.** Muestra «Finalizada el dd/mm/aa, hh:mm» en formato de 24 horas; si la orden no tiene `completadoEn`, usa `creado` y muestra «Creada el …».
- **Gestión del menú.** Tarjetas con imagen, categoría, descripción, precio y un selector Disponible / No disponible que escribe directamente en Firestore.
- **Alta de platillos.** Nombre, precio (admite decimales con `step="any"`), categoría, imagen JPG/PNG y descripción. La imagen se reduce a un máximo de 800 px de lado y se exporta como JPEG de calidad 0.7; se rechaza si supera los 900 KB.
- **Robustez de lectura.** `leerProducto` y `leerOrden` normalizan tipos y descartan documentos rotos con un aviso no bloqueante. Cada pantalla tiene estados de carga, error y vacío.
- **Errores visibles.** Los fallos de escritura se muestran en la tarjeta y los de render los captura un `ErrorBoundary` con opción de recargar.
- **Nombres en plural.** La lista de una orden pluraliza en español respetando artículos y conectores: «2 Cafés Capuchinos», «3 Pizzas de Pepperoni».

### Detalles técnicos

- Tailwind v4 se configura solo desde CSS (`@import "tailwindcss"` en `src/index.css`); no hay archivos `tailwind.config.js` ni `postcss.config.js`.
- React Compiler permite escribir componentes sin `useMemo`/`useCallback` manuales en la mayoría de los casos.
- El panel es una SPA con `BrowserRouter`: al desplegarlo, el servidor debe redirigir las rutas desconocidas a `index.html`.
- El proyecto incluye ESLint 10 (flat config) con reglas de TypeScript, hooks y refresh.

---

## App móvil — `RestaurantApp`

Aplicación del comensal, construida con **React Native CLI 0.87.1** (no Expo).

### Stack

| Herramienta | Versión | Detalle |
| --- | --- | --- |
| React Native | 0.87.1 | CLI, proyecto Android e iOS nativos |
| React | 19.2.3 | |
| React Navigation | 7 | `native-stack` con transiciones y headers personalizados |
| react-native-paper | 5.15 | Botones, tarjetas y tipografía |
| Firebase | 13.4 | Firestore: lectura del menú y escritura de la orden |
| Node.js | ≥ 22.11 | Requisito declarado en `package.json` |
| Android | minSdk 24 · target 36 · compile 37 | Gradle 9.4 · JDK 17 |

### Pantallas

| Pantalla | Función |
| --- | --- |
| `NuevaOrden` | Pantalla inicial; botón para entrar al menú. |
| `Menu` | Platillos disponibles agrupados por categoría, con imagen, descripción y precio. En el header aparece el acceso al resumen cuando hay ítems. |
| `DetallePlatillo` | Imagen grande, descripción y precio del platillo elegido. |
| `FormularioPlatillo` | Selector de cantidad 1–10 y subtotal en vivo. |
| `ResumenPedido` | Edita cantidades, elimina líneas y muestra el total. Bloquea el botón físico de retroceso. |
| `ProgresoPedido` | Espera del tiempo, cuenta regresiva o estado «ESTA LISTA» con el detalle. |

### Estado y reglas del carrito

- `FirebaseState` se suscribe **una sola vez** al menú con `where('existencia', '==', true)` y expone `menu`, `cargando` y `error`.
- `PedidoState` usa `useReducer` con las acciones `SELECCIONAR_PRODUCTOS`, `CONFIRMAR_ORDENAR_PLATILLO`, `ELIMINAR_PRODUCTO`, `ACTUALIZAR_CANTIDAD` y `PEDIDO_ORDENADO`.
- Las reglas viven en `utils/pedido.js` y las comparten la UI y el reducer: cantidad entre **1 y 10**, totales redondeados a dos decimales y un `lineaId` único por línea para que dos cafés puedan coexistir como líneas distintas.
- Al eliminar, se usa la **posición** de la línea, no el id del platillo; si no, un platillo repetido borraba siempre el primero.

### Envío de la orden

- Se escribe con `setDoc` sobre un id generado por el cliente y se descartan imagen e id de línea.
- Un `ref` evita el doble envío si se pulsa Confirmar varias veces, y **reutiliza la misma referencia** al reintentar.
- Un overlay con `ActivityIndicator` cubre la pantalla mientras se escribe. Si a los **20 segundos** no hubo respuesta (por ejemplo, sin conexión), se libera la pantalla y se avisa, para que el usuario no quede encerrado.
- Los fallos de lectura y de escritura se muestran con `Alert` o en pantalla, no solo en la consola.

### Progreso del pedido

- Escucha el documento de la orden con `onSnapshot`.
- **Sin tiempo definido:** «Hemos recibido tu orden… Estamos calculando el tiempo de entrega».
- **Con tiempo:** cuenta regresiva `mm:ss` calculada como `tiempoinicio + tiempoentrega × 60 s`, con `creado` como respaldo para órdenes antiguas.
- **Lista:** muestra el detalle (`2 x Café Capuchino`), «ESTA LISTA» y el botón para comenzar una orden nueva.
- **Errores:** si el documento no existe o falla la lectura, ofrece **Volver a intentar** (vuelve a suscribirse) o **Crear una orden nueva**.

### Configuración y build

- React Native no lee `.env` directamente. El script `scripts/build-env.js` convierte `.env` en `env.js` (ambos ignorados por git) antes de arrancar Metro.
- `npm run android:full` automatiza en Windows: genera `env.js`, libera el puerto 8081, inicia el emulador si hace falta, limpia datos de la app, levanta Metro, compila, instala y relanza.
- `npm run build:apk` compila `assembleRelease` y copia el APK a `RestaurantApp/app-restaurant.apk`. Ojo: usa la **firma de debug**, sirve para probar e instalar por sideload, no para publicar en Play Store.
- El icono de la app se genera a partir del **mismo favicon de la web**: PNG legacy para API 24–25, icono adaptativo en `mipmap-anydpi-v26` y capa `monochrome` para los iconos temáticos de Android 13+.

### Identidad visual

Ambas apps comparten el amarillo **#FFDA00**, el negro y el favicon. En la app móvil el header es amarillo; en el panel, la barra lateral es oscura y el elemento activo se resalta en amarillo.

---

## Capturas — Panel web

Las imágenes están en [`Screenshots/web`](./Screenshots/web). Recorrido: órdenes pendientes → definición del tiempo → confirmación → historial → menú.

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./Screenshots/web/01-ordenes-pendientes.png" alt="Órdenes pendientes en el panel web" width="100%">
      <br><sub><b>1. Órdenes pendientes.</b> La tarjeta con borde amarillo todavía no tiene tiempo de entrega asignado.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./Screenshots/web/02-orden-con-tiempo.png" alt="Orden con tiempo de entrega definido" width="100%">
      <br><sub><b>2. Tiempo definido.</b> La orden tiene 5 minutos y ofrece «Marcar como lista» y «Cambiar tiempo».</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./Screenshots/web/03-confirmar-orden-lista.png" alt="Confirmación para marcar una orden como lista" width="100%">
      <br><sub><b>3. Confirmación.</b> SweetAlert2 avisa que la orden dejará de aparecer en pendientes.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./Screenshots/web/04-ordenes-finalizadas.png" alt="Historial de órdenes finalizadas" width="100%">
      <br><sub><b>4. Órdenes finalizadas.</b> Historial en orden descendente con fecha y hora en formato de 24 horas.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./Screenshots/web/05-menu.png" alt="Grilla del menú en el panel web" width="100%">
      <br><sub><b>5. Menú.</b> Grilla responsiva con imagen, categoría, precio y selector de existencia por platillo.</sub>
    </td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

---

## Capturas — App móvil

Las imágenes están en [`Screenshots/mobile`](./Screenshots/mobile). Recorrido completo, desde el inicio hasta el pedido listo.

<table>
  <tr>
    <td width="33%" align="center" valign="top">
      <img src="./Screenshots/mobile/01-nueva-orden.png" alt="Pantalla Nueva Orden" width="100%">
      <br><sub><b>1. Nueva orden.</b> Punto de partida del cliente.</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="./Screenshots/mobile/02-menu.png" alt="Menú agrupado por categorías" width="100%">
      <br><sub><b>2. Nuestro menú.</b> Disponibles, agrupados por categoría.</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="./Screenshots/mobile/03-detalle-platillo.png" alt="Detalle del platillo" width="100%">
      <br><sub><b>3. Detalle.</b> Imagen, descripción y precio.</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <img src="./Screenshots/mobile/04-ordenar-platillo.png" alt="Selector de cantidad y subtotal" width="100%">
      <br><sub><b>4. Cantidad.</b> De 1 a 10, con subtotal en vivo.</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="./Screenshots/mobile/05-confirmar-platillo.png" alt="Confirmación al agregar el platillo" width="100%">
      <br><sub><b>5. Confirmar platillo.</b> Avisa que luego no se podrá modificar.</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="./Screenshots/mobile/06-resumen-pedido.png" alt="Resumen del pedido con total" width="100%">
      <br><sub><b>6. Resumen.</b> Editar cantidades, eliminar líneas y ver el total.</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <img src="./Screenshots/mobile/07-eliminar-articulo.png" alt="Confirmación para eliminar un artículo" width="100%">
      <br><sub><b>7. Eliminar artículo.</b> Confirmación antes de quitarlo del pedido.</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="./Screenshots/mobile/08-revisar-pedido.png" alt="Confirmación final del pedido" width="100%">
      <br><sub><b>8. Revisar pedido.</b> Última confirmación antes de enviarlo a la cocina.</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="./Screenshots/mobile/09-progreso-esperando-tiempo.png" alt="Esperando el tiempo de entrega" width="100%">
      <br><sub><b>9. En espera.</b> La cocina todavía no asignó el tiempo.</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <img src="./Screenshots/mobile/10-progreso-cuenta-regresiva.png" alt="Cuenta regresiva del pedido" width="100%">
      <br><sub><b>10. Cuenta regresiva.</b> Corre desde <code>tiempoinicio</code> y se sincroniza en tiempo real.</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="./Screenshots/mobile/11-orden-lista.png" alt="Pedido listo para retirar" width="100%">
      <br><sub><b>11. Pedido listo.</b> Detalle de lo pedido y aviso para pasar a recogerlo.</sub>
    </td>
    <td width="33%" valign="top"></td>
  </tr>
</table>

---

## Requisitos

- **Node.js** ≥ 22.22.0 para el panel web (lo exige React Router 8) y ≥ 22.11.0 para la app móvil.
- **npm**.
- Para la app móvil: **JDK 17**, **Android Studio** con SDK 37 y un emulador o dispositivo con Android 7.0 (API 24) o superior.
- Para iOS: macOS, Xcode y CocoaPods.

---

## Instalación y ejecución

### Panel web

```bash
cd restaurant-cliente
npm install
cp .env.example .env        # macOS / Linux / Git Bash
Copy-Item .env.example .env # Windows PowerShell
```

Completá `.env` con la configuración de tu proyecto de Firebase (Consola de Firebase → Configuración del proyecto → Tus apps). Después:

```bash
npm run dev
```

Disponible en <http://localhost:5173>. Si cambiás variables de entorno, reiniciá el servidor: Vite las inyecta en tiempo de build.

### App móvil

```bash
cd RestaurantApp
npm install
cp .env.example .env
```

Completá `.env` y generá el archivo que lee la app:

```bash
node scripts/build-env.js   # .env → env.js
npm start                   # Metro en el puerto 8081
npm run android             # compila e instala en el emulador/dispositivo
```

En Windows, un solo comando hace todo (genera `env.js`, inicia el emulador, limpia la app, levanta Metro e instala):

```bash
npm run android:full
```

> `android:full` ejecuta `start.ps1` y hace `pm clear` sobre `com.restaurantapp`: **borra los datos locales de la app**. Es útil para probar un arranque limpio.

### APK de prueba

```bash
npm run build:apk
```

El APK queda en `RestaurantApp/app-restaurant.apk`. Recordá que se firma con la clave de debug; para distribuir hay que generar un keystore propio.

### iOS

```bash
cd RestaurantApp
bundle install
bundle exec pod install
npm run ios
```

---

## Variables de entorno

### Panel web (`restaurant-cliente/.env`)

| Variable | Descripción |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | API key del proyecto web. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Dominio de autenticación. |
| `VITE_FIREBASE_PROJECT_ID` | ID del proyecto. |
| `VITE_FIREBASE_STORAGE_BUCKET` | Bucket de Storage. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender ID de Cloud Messaging. |
| `VITE_FIREBASE_APP_ID` | ID de la app web. |
| `VITE_FIREBASE_MEASUREMENT_ID` | Opcional; solo Analytics. |

Si falta alguna de las obligatorias, la app falla al arrancar con un mensaje que indica cuáles faltan.

### App móvil (`RestaurantApp/.env`)

| Variable | Descripción |
| --- | --- |
| `FIREBASE_API_KEY` | API key. |
| `FIREBASE_AUTH_DOMAIN` | Dominio de autenticación. |
| `FIREBASE_PROJECT_ID` | ID del proyecto. |
| `FIREBASE_STORAGE_BUCKET` | Bucket de Storage. |
| `FIREBASE_MESSAGING_SENDER_ID` | Sender ID. |
| `FIREBASE_APP_ID` | ID de la app Android/iOS. |
| `FIREBASE_MEASUREMENT_ID` | Opcional. |

Reglas para ambos proyectos:

- `.env`, `env.js` y las variantes locales están **ignorados por git**. `.env.example` sí se versiona como plantilla.
- El `apiKey` de Firebase **no es un secreto**: la seguridad depende de las reglas de Firestore y de los dominios autorizados, no de ocultar ese valor. Las variables de entorno sirven para separar entornos (dev / staging / producción).

---

## Scripts

### `restaurant-cliente`

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con HMR en el puerto 5173. |
| `npm run build` | Chequeo de tipos (`tsc -b`) y build de producción en `dist/`. |
| `npm run preview` | Sirve localmente el resultado del build. |
| `npm run lint` | ESLint sobre todo el proyecto. |

### `RestaurantApp`

| Comando | Descripción |
| --- | --- |
| `npm start` | Metro bundler. |
| `npm run android` | Compila e instala en Android. |
| `npm run android:full` | Flujo completo en Windows (env + emulador + Metro + instalación). |
| `npm run ios` | Compila e instala en iOS (requiere macOS y Pods). |
| `npm run build:env` | Genera `env.js` desde `.env`. |
| `npm run build:apk` | Genera el APK release de prueba en la raíz de la app. |
| `npm run lint` | ESLint. |
| `npm test` | Jest (test de ejemplo del template). |
| `npm run clean:deps` | Elimina builds de Android y `node_modules`. |

---

## Decisiones técnicas y detalles de implementación

- **Una sola suscripción por pantalla.** El menú móvil se suscribe una vez mientras el provider está montado; el panel comparte `useOrdenes` entre pendientes e historial. Al desmontar se cancela el listener.
- **`tiempoinicio` en lugar de `creado`.** Definir el tiempo con demora ya no hace que el cliente vea «ESTA LISTA» de inmediato: el plazo corre desde que la cocina lo asigna.
- **Lectura defensiva.** Funciones como `leerOrden` y `leerProducto` validan tipos, normalizan campos faltantes y descartan documentos inválidos con un aviso. Un documento roto no tumba una pantalla completa.
- **IDs generados por el cliente.** Permiten reintentar un envío sin duplicar la orden y habilitan compensación de latencia de Firestore.
- **Sin imágenes en las órdenes.** Las líneas guardan solo lo necesario (`id`, `nombre`, precio, cantidad y subtotal) para no acercarse al límite de 1 MiB por documento.
- **Compresión en el navegador.** La imagen se reduce a 800 px y se exporta como JPEG 0.7 antes de guardarse como base64; así el documento del platillo entra cómodo en Firestore.
- **React Compiler.** El panel evita memoización manual; el código se mantiene más simple sin perder rendimiento.
- **Tailwind v4 sin configuración JS.** Todos los estilos y tokens viven en CSS.
- **Accesibilidad básica.** `role="status"` en los spinners, `aria-live` en avisos, etiquetas en los controles y `accessibilityLabel` en el selector de cantidad.
- **Icono compartido.** El favicon de la web y el icono de lanzamiento de Android salen del mismo archivo; el adaptativo incluye capa `monochrome` para Android 13+.

---

## Limitaciones conocidas

- **Sin autenticación.** Cualquier cliente con la configuración de Firebase puede leer y escribir las colecciones. Antes de un entorno real hay que agregar Auth y reglas de Firestore.
- **Reglas de Firestore no versionadas.** No hay `firestore.rules` ni `firebase.json` en el repositorio; los mensajes de error del panel y de la app mencionan las reglas para facilitar el diagnóstico.
- **Imágenes en base64 dentro del documento**, no en Cloud Storage. Funciona para un menú chico, pero no escala a muchos platillos ni a imágenes grandes.
- **El historial pagina en el cliente.** Se traen todas las órdenes completadas y se muestran de a 12; con un historial muy grande convendría limitar en el servidor con un índice compuesto.
- **Sin tests automatizados propios.** Solo está el test de ejemplo que genera React Native; las verificaciones realizadas fueron manuales y de extremo a extremo.
