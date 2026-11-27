// Acciones de productos
export const OBTENER_PRODUCTOS_EXITO = 'OBTENER_PRODUCTOS_EXITO' as const;

// Acciones del pedido
export const SELECCIONAR_PRODUCTOS = 'SELECCIONAR_PRODUCTOS' as const;
export const CONFIRMAR_ORDENAR_PLATILLO = 'CONFIRMAR_ORDENAR_PLATILLO' as const;
export const ELIMINAR_PRODUCTO = 'ELIMINAR_PRODUCTO' as const;
export const ACTUALIZAR_CANTIDAD = 'ACTUALIZAR_CANTIDAD' as const;
export const PEDIDO_ORDENADO = 'PEDIDO_ORDENADO' as const;

/**
 * Platillo tal como viene de la colección 'productos' de Firestore.
 * 'existencia' solo existe en el menú; no se copia a las líneas del pedido.
 */
export interface Producto {
    id: string
    nombre: string
    precio: number
    categoria: string
    descripcion: string
    imagen: string
    existencia: boolean
}

/**
 * Línea del carrito: un platillo con la cantidad elegida y su subtotal.
 * lineaId identifica la línea (el mismo platillo puede estar dos veces).
 */
export interface LineaPedido extends Omit<Producto, 'existencia'> {
    cantidad: number
    total: number
    lineaId: string
}

/** Producto seleccionado en el menú, antes de elegir la cantidad. */
export type PlatilloSeleccionado = Omit<Producto, 'existencia'>

/** Orden tal como se guarda en la colección 'ordenes'. */
export interface OrdenGuardada {
    tiempoentrega: number
    completado: boolean
    total: number
    // La orden guardada no incluye la imagen (base64) ni el id de línea.
    orden: Omit<LineaPedido, 'imagen' | 'lineaId'>[]
    creado: unknown
}

/** Estado global del carrito y de la orden en curso. */
export interface EstadoPedido {
    pedido: LineaPedido[]
    platillo: PlatilloSeleccionado | null
    total: number
    idpedido: string
}

/** Rutas del stack de navegación de la app. */
export type RootStackParamList = {
    NuevaOrden: undefined
    Menu: undefined
    DetallePlatillo: undefined
    FormularioPlatillo: undefined
    ResumenPedido: undefined
    ProgresoPedido: undefined
}

/** Estado del menú (colección 'productos'). */
export interface EstadoFirebase {
    menu: Producto[]
}

/** Acciones que entiende firebaseReducer. */
export type AccionFirebase = { type: typeof OBTENER_PRODUCTOS_EXITO; payload: Producto[] }

/** Acciones que entiende pedidosReducer. */
export type AccionPedido =
    | { type: typeof SELECCIONAR_PRODUCTOS; payload: PlatilloSeleccionado }
    | { type: typeof CONFIRMAR_ORDENAR_PLATILLO; payload: LineaPedido }
    | { type: typeof ELIMINAR_PRODUCTO; payload: number }
    | { type: typeof ACTUALIZAR_CANTIDAD; payload: { indice: number; cantidad: number } }
    | { type: typeof PEDIDO_ORDENADO; payload: string }
