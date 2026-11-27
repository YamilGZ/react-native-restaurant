import { createContext, useContext } from "react";

// Valor por defecto null: fuera del Provider el contexto no es undefined,
// así el error es explícito en vez de un "cannot destructure" críptico.
const PedidoContext = createContext(null);

/**
 * Hook usePedido.
 *
 * Devuelve el estado y las acciones del carrito de pedido.
 * Lanza un error claro si se usa fuera de PedidoState.
 */
export const usePedido = () => {
    const context = useContext(PedidoContext);

    if (!context) {
        throw new Error('usePedido debe usarse dentro de PedidoState');
    }

    return context;
}

export default PedidoContext;
