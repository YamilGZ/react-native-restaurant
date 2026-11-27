import {
    SELECCIONAR_PRODUCTOS,
    CONFIRMAR_ORDENAR_PLATILLO,
    ELIMINAR_PRODUCTO,
    ACTUALIZAR_CANTIDAD,
    PEDIDO_ORDENADO
} from '../../types'
import type { AccionPedido, EstadoPedido, LineaPedido } from '../../types'

import { calcularTotalLinea, limitarCantidad } from '../../utils/pedido';

/**
 * Suma el total de cada línea del carrito.
 * El total se recalcula acá, junto con cada cambio del pedido, para que
 * nunca quede un render mostrando un total viejo.
 */
const calcularTotalPedido = (pedido: LineaPedido[]): number =>
    pedido.reduce((acumulado, articulo) => acumulado + (Number(articulo.total) || 0), 0);

export default (state: EstadoPedido, action: AccionPedido): EstadoPedido => {
    switch (action.type) {
        case SELECCIONAR_PRODUCTOS:
            return {
                ...state,
                platillo: action.payload
            }
        case CONFIRMAR_ORDENAR_PLATILLO: {
            const pedido = [...state.pedido, action.payload];

            return {
                ...state,
                pedido,
                total: calcularTotalPedido(pedido)
            }
        }
        case ELIMINAR_PRODUCTO: {
            // El payload es la posición de la línea en el carrito, no el id.
            // Con el id, un platillo agregado dos veces borraba siempre la primera.
            const indice = action.payload;

            if (indice < 0 || indice >= state.pedido.length) {
                return state;
            }

            const pedido = state.pedido.filter( (_, i) => i !== indice );

            return {
                ...state,
                pedido,
                total: calcularTotalPedido(pedido)
            }
        }
        case ACTUALIZAR_CANTIDAD: {
            // Cambia la cantidad de una línea del carrito (editar el pedido).
            const { indice, cantidad } = action.payload;
            const articulo = state.pedido[indice];

            if (!articulo) {
                return state;
            }

            // El reducer no confía en el caller: ajusta la cantidad a 1-10
            const cantidadValida = limitarCantidad(cantidad);

            const pedido = state.pedido.map( (item, i) => i === indice
                ? {
                    ...item,
                    cantidad: cantidadValida,
                    total: calcularTotalLinea(item.precio, cantidadValida)
                }
                : item
            );

            return {
                ...state,
                pedido,
                total: calcularTotalPedido(pedido)
            }
        }
        case PEDIDO_ORDENADO:
            return {
                ...state,
                pedido: [],
                total: 0,
                idpedido: action.payload
            }
        default:
            return state;
    }
}
