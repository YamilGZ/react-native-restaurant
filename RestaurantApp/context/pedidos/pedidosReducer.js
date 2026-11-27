import {
    SELECCIONAR_PRODUCTOS,
    CONFIRMAR_ORDENAR_PLATILLO,
    MOSTRAR_RESUMEN,
    ELIMINAR_PRODUCTO,
    ACTUALIZAR_CANTIDAD,
    PEDIDO_ORDENADO
} from '../../types'

export default (state,action) => {
    switch (action.type) {
        case SELECCIONAR_PRODUCTOS:
            return {
                ...state,
                platillo: action.payload
            }
        case CONFIRMAR_ORDENAR_PLATILLO:
            return {
                ...state,
                pedido: [...state.pedido, action.payload]
            }
        case MOSTRAR_RESUMEN:
            return {
                ...state,
                total: action.payload
            }
        case ELIMINAR_PRODUCTO: {
            // El payload es la posición de la línea en el carrito, no el id.
            // Con el id, un platillo agregado dos veces borraba siempre la primera.
            const indice = action.payload;

            if (indice < 0 || indice >= state.pedido.length) {
                return state;
            }

            return {
                ...state,
                pedido: state.pedido.filter( (_, i) => i !== indice )
            }
        }
        case ACTUALIZAR_CANTIDAD: {
            // Cambia la cantidad de una línea del carrito y recalcula su total.
            // El total del pedido se recalcula solo en ResumenPedido, que suma
            // el total de cada línea.
            const { indice, cantidad } = action.payload;
            const articulo = state.pedido[indice];

            if (!articulo) {
                return state;
            }

            return {
                ...state,
                pedido: state.pedido.map( (item, i) => i === indice
                    ? {
                        ...item,
                        cantidad,
                        total: Number(item.precio) * cantidad
                    }
                    : item
                )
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