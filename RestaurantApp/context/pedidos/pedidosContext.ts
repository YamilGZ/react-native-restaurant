import { createContext } from "react";

import type { LineaPedido, PlatilloSeleccionado } from '../../types';

export interface PedidoContextType {
    pedido: LineaPedido[]
    platillo: PlatilloSeleccionado | null
    total: number
    idpedido: string
    seleccionarPlatillo: (platillo: PlatilloSeleccionado) => void
    guardarPedido: (pedido: LineaPedido) => void
    eliminarProducto: (indice: number) => void
    actualizarCantidad: (indice: number, cantidad: number) => void
    pedidoRealizado: (id: string) => void
}

const PedidoContext = createContext<PedidoContextType | null>(null);

export default PedidoContext;
