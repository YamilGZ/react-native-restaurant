import React, { useCallback, useMemo, useReducer } from "react";

import PedidoContext from "./pedidosContext";
import pedidosReducer from "./pedidosReducer";
import {
    SELECCIONAR_PRODUCTOS,
    CONFIRMAR_ORDENAR_PLATILLO,
    MOSTRAR_RESUMEN,
    ELIMINAR_PRODUCTO,
    ACTUALIZAR_CANTIDAD,
    PEDIDO_ORDENADO
} from '../../types/index';

const PedidoState = props => {

    // crear state inicial
    const initialState = {
        pedido: [],
        platillo: null,
        total: 0,
        idpedido: ''
    }

    // use reducer con dispatch para ejecutar las funciones
    const [ state, dispatch ] = useReducer(pedidosReducer, initialState);

    // Las funciones se memoizan con useCallback para que su identidad sea estable.
    // Así se pueden usar como dependencia de useEffect sin provocar bucles infinitos.

    // Seleccionar el producto que el usuario desea ordenar
    const seleccionarPlatillo = useCallback(platillo => {
        dispatch({
            type: SELECCIONAR_PRODUCTOS,
            payload: platillo
        })
    }, [])

    // Cuando el usuario confirma un platillo
    const guardarPedido = useCallback(pedido => {
        dispatch({
            type: CONFIRMAR_ORDENAR_PLATILLO,
            payload: pedido
        })
    }, [])

    // Muestra el total a pagar en el resumen
    const mostrarResumen = useCallback(total => {
        dispatch({
            type: MOSTRAR_RESUMEN,
            payload: total
        })
    }, [])

    // Elimina un articulo del carrito por su posición en la lista
    const eliminarProducto = useCallback(indice => {
        dispatch({
            type: ELIMINAR_PRODUCTO,
            payload: indice
        })
    }, [])

    // Cambia la cantidad de una línea del carrito (editar el pedido)
    const actualizarCantidad = useCallback((indice, cantidad) => {
        dispatch({
            type: ACTUALIZAR_CANTIDAD,
            payload: { indice, cantidad }
        })
    }, [])

    const pedidoRealizado = useCallback(id => {
        dispatch({
            type: PEDIDO_ORDENADO,
            payload: id
        })
    }, [])

    // El value se memoiza para no recrear el contexto en cada render
    const value = useMemo(() => ({
        pedido: state.pedido,
        platillo: state.platillo,
        total: state.total,
        idpedido: state.idpedido,
        seleccionarPlatillo,
        guardarPedido,
        mostrarResumen,
        eliminarProducto,
        actualizarCantidad,
        pedidoRealizado
    }), [
        state.pedido,
        state.platillo,
        state.total,
        state.idpedido,
        seleccionarPlatillo,
        guardarPedido,
        mostrarResumen,
        eliminarProducto,
        actualizarCantidad,
        pedidoRealizado
    ])

    return (
        <PedidoContext.Provider value={value}>
            {props.children}
        </PedidoContext.Provider>
    )
}

export default PedidoState;
