import {
    SELECCIONAR_PRODUCTOS,
    CONFIRMAR_ORDENAR_PLATILLO,
    MOSTRAR_RESUMEN,
    ELIMINAR_PRODUCTO,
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
            // Elimina solo la primera línea que coincida con el id.
            // Si el mismo platillo se agregó dos veces, antes se borraban ambas.
            const indice = state.pedido.findIndex( articulo => articulo.id === action.payload );

            if (indice === -1) {
                return state;
            }

            return {
                ...state,
                pedido: state.pedido.filter( (_, i) => i !== indice )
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