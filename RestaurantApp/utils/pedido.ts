/**
 * Reglas del carrito compartidas por la interfaz y el reducer.
 *
 * Viven en su propio archivo porque las usan dos capas distintas:
 * - SelectorCantidad, para habilitar o deshabilitar los botones.
 * - pedidosReducer, para validar lo que llega y calcular los totales.
 */

// Cantidad mínima y máxima por línea del pedido.
// El mínimo es 1: para quitar un artículo existe el botón Eliminar.
export const CANTIDAD_MINIMA = 1;
export const CANTIDAD_MAXIMA = 10;

/**
 * Ajusta una cantidad a los límites permitidos.
 * Si el valor no es un número utilizable devuelve la cantidad mínima,
 * así el reducer nunca guarda NaN ni valores fuera de rango.
 */
export const limitarCantidad = (cantidad: number | string): number => {
    const numero = Number(cantidad);

    if (!Number.isFinite(numero)) {
        return CANTIDAD_MINIMA;
    }

    return Math.min(Math.max(Math.trunc(numero), CANTIDAD_MINIMA), CANTIDAD_MAXIMA);
}

/**
 * Total de una línea: precio unitario por cantidad.
 * Se redondea a dos decimales para evitar artefactos de coma flotante
 * (por ejemplo 10.1 * 3 = 30.299999999999997).
 */
export const calcularTotalLinea = (precio: number | string, cantidad: number): number => {
    const numero = Number(precio);

    if (!Number.isFinite(numero)) {
        return 0;
    }

    return Math.round(numero * cantidad * 100) / 100;
}

/**
 * Identificador de una línea del carrito.
 * Se usa como key de la lista: con el índice, borrar un artículo cambiaba
 * la key de todos los siguientes y React los volvía a montar.
 */
export const crearLineaId = (): string => `${Date.now()}-${Math.random().toString(36).slice(2)}`;
