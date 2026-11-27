import React, { useCallback, useMemo, useReducer } from "react";

import PedidoContext, { type PedidoContextType } from "./pedidosContext";
import pedidosReducer from "./pedidosReducer";
import {
    SELECCIONAR_PRODUCTOS,
    CONFIRMAR_ORDENAR_PLATILLO,
    ELIMINAR_PRODUCTO,
    ACTUALIZAR_CANTIDAD,
    PEDIDO_ORDENADO
} from '../../types';
import type { EstadoPedido, LineaPedido, PlatilloSeleccionado } from '../../types';

interface PedidoStateProps {
    children: React.ReactNode
}

const initialState: EstadoPedido = {
    pedido: [],
    platillo: null,
    total: 0,
    idpedido: ''
}

const PedidoState = ({ children }: PedidoStateProps) => {

    // use reducer con dispatch para ejecutar las funciones
    const [ state, dispatch ] = useReducer(pedidosReducer, initialState);

    // Las funciones se memoizan con useCallback para que su identidad sea estable.
    // Así se pueden usar como dependencia de useEffect sin provocar bucles infinitos.

    // Seleccionar el producto que el usuario desea ordenar
    const seleccionarPlatillo = useCallback((platillo: PlatilloSeleccionado) => {
        dispatch({
            type: SELECCIONAR_PRODUCTOS,
            payload: platillo
        })
    }, [])

    // Cuando el usuario confirma un platillo
    const guardarPedido = useCallback((pedido: LineaPedido) => {
        dispatch({
            type: CONFIRMAR_ORDENAR_PLATILLO,
            payload: pedido
        })
    }, [])

    // Elimina un articulo del carrito por su posición en la lista
    const eliminarProducto = useCallback((indice: number) => {
        dispatch({
            type: ELIMINAR_PRODUCTO,
            payload: indice
        })
    }, [])

    // Cambia la cantidad de una línea del carrito (editar el pedido)
    const actualizarCantidad = useCallback((indice: number, cantidad: number) => {
        dispatch({
            type: ACTUALIZAR_CANTIDAD,
            payload: { indice, cantidad }
        })
    }, [])

    const pedidoRealizado = useCallback((id: string) => {
        dispatch({
            type: PEDIDO_ORDENADO,
            payload: id
        })
    }, [])

    // El value se memoiza para no recrear el contexto en cada render
    const value = useMemo<PedidoContextType>(() => ({
        pedido: state.pedido,
        platillo: state.platillo,
        total: state.total,
        idpedido: state.idpedido,
        seleccionarPlatillo,
        guardarPedido,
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
        eliminarProducto,
        actualizarCantidad,
        pedidoRealizado
    ])

    return (
        <PedidoContext.Provider value={value}>
            {children}
        </PedidoContext.Provider>
    )
}

export default PedidoState;
