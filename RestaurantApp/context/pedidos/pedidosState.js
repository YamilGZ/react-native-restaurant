import React,{ useReducer } from "react";

import PedidoContext from "./pedidosContext";
import pedidosReducer from "./pedidosReducer";
import { SELECCIONAR_PRODUCTOS} from '../../types/index';

const PedidoState = props => {

    // crear state inicial
    const initialState = {
        pedido: [],
        platillo: null
    }

    // use reducer con dispcht para ejecutar las funciones
    const [ state, dispatch ] = useReducer(pedidosReducer, initialState);

    // Seleccionar el producto que el usuario desea ordenar
    const seleccionarPlatillo = platillo => {
        dispatch({
            type: SELECCIONAR_PRODUCTOS,
            payload: platillo
        })
    }

    return (
        <PedidoContext.Provider
            value={{
                pedido: state.pedido,
                platillo: state.platillo,
                seleccionarPlatillo
            }}
        >
            {props.children}
        </PedidoContext.Provider>
    )
}

export default PedidoState;
