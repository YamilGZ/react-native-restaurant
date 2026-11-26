import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { useFirebase } from "../../firebase";

// Tipado de cada platillo dentro de una orden.
type PlatilloEnOrden = {
    cantidad: number
    nombre: string
}

// Tipado del objeto orden recibido como prop.
type OrdenData = {
    id: string
    orden: PlatilloEnOrden[]
    total: number
    tiempoentrega: number
    completado: boolean
}

type OrdenProps = {
    orden: OrdenData
}

/**
 * Componente Orden.
 *
 * Muestra una orden pendiente y permite:
 * - Definir el tiempo de entrega en minutos.
 * - Marcar la orden como lista (completada).
 */
const Orden = ({ orden }: OrdenProps) => {

    // Estado local para el input de tiempo de entrega.
    const [tiempoentrega, guardarTiempoEntrega] = useState(0);

    // Acceso a Firestore a través del contexto de Firebase.
    const { firebase } = useFirebase();

    /**
     * Guarda el tiempo de entrega definido en Firestore.
     */
    const definirTiempo = async (id: string) => {
        try {
            await updateDoc(doc(firebase.db, "ordenes", id), {
                tiempoentrega,
            });
        } catch (error) {
            console.error("Error al definir tiempo:", error);
        }
    };

    /**
     * Marca la orden como completada en Firestore.
     */
    const completarOrden = async (id: string) => {
        try {
            await updateDoc(doc(firebase.db, "ordenes", id), {
                completado: true,
            });
        } catch (error) {
            console.error("Error al completar orden:", error);
        }
    };

    return (
        <div className="sm:w-1/2 lg:w-1/3 px-2 mb-4">
            <div className="p-3 shadow-md bg-white rounded">
                <h1 className="text-yellow-600 text-lg font-bold">{orden.id}</h1>

                {orden.orden.map((platillo, index) => (
                    <p key={index} className="text-gray-600">
                        {platillo.cantidad} {platillo.nombre}
                    </p>
                ))}

                <p className="text-gray-700 font-bold">Total a Pagar: ${orden.total}</p>

                {orden.tiempoentrega === 0 && (
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Tiempo de Entrega
                        </label>

                        <input
                            type="number"
                            className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            min="1"
                            max="20"
                            placeholder="20"
                            value={tiempoentrega}
                            onChange={(e) => guardarTiempoEntrega(parseInt(e.target.value) || 0)}
                        />

                        <button
                            onClick={() => definirTiempo(orden.id)}
                            type="button"
                            className="bg-gray-800 hover:bg-gray-900 w-full mt-5 p-2 text-white uppercase font-bold rounded"
                        >
                            Definir Tiempo
                        </button>
                    </div>
                )}

                {orden.tiempoentrega > 0 && (
                    <p className="text-gray-700">
                        Tiempo de Entrega:
                        <span className="font-bold"> {orden.tiempoentrega} Minutos</span>
                    </p>
                )}

                {!orden.completado && orden.tiempoentrega > 0 && (
                    <button
                        type="button"
                        className="bg-blue-800 hover:bg-blue-700 w-full mt-5 p-2 text-white uppercase font-bold rounded"
                        onClick={() => completarOrden(orden.id)}
                    >
                        Marcar como lista
                    </button>
                )}
            </div>
        </div>
    );
};

export default Orden;
