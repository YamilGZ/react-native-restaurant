import React,{ useReducer } from "react";

import PedidoContext from "./pedidosContext";
import pedidosReducer from "./pedidosReducer";

const PedidoState = props => {

    // crear state inicial
    const initialState = {
        pedido: []
    }

    // use reducer con dispcht para ejecutar las funciones
    const [ state, dispatch ] = useReducer(pedidosReducer, initialState);

    return (
        <PedidoContext.Provider
            value={{
                pedido: state.pedido
            }}
        >
            {props.children}
        </PedidoContext.Provider>
    )
}

export default PedidoState;