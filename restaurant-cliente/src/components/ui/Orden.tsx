import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { useFirebase } from "../../firebase";
import { pluralizarNombre } from "../../utils/pluralizar";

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
     *
     * Valida que sea un número entero mayor a 0 antes de escribir.
     * El 0 se reserva para "sin tiempo asignado", por eso no es un valor válido.
     */
    const definirTiempo = async (id: string) => {
        // Validación: el tiempo de entrega debe ser mayor a 0.
        if (!Number.isInteger(tiempoentrega) || tiempoentrega <= 0) {
            console.error("El tiempo de entrega debe ser mayor a 0");
            return;
        }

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

    // Indica si la orden aún no tiene tiempo de entrega asignado.
    const esPendiente = orden.tiempoentrega === 0

    return (
        <div className="sm:w-1/2 lg:w-1/3 px-2 mb-4">
            {/** Contenedor de la tarjeta con fondo gris y borde según estado. */}
            <div
                className={`p-5 shadow-md rounded-lg border-4 bg-gray-200 ${
                    esPendiente ? 'border-yellow-400' : 'border-green-400'
                }`}
            >
                {/** Encabezado: ID de la orden. */}
                <h2 className="text-yellow-600 text-lg font-bold mb-3 wrap-break-word">
                    {orden.id}
                </h2>

                {/** Listado de platillos con separación entre cada uno. */}
                <ul className="space-y-2 mb-4">
                    {orden.orden.map((platillo, index) => {
                        // Si la cantidad es mayor a 1, pluraliza el nombre en español.
                        const nombreMostrado = platillo.cantidad > 1
                            ? pluralizarNombre(platillo.nombre)
                            : platillo.nombre

                        return (
                            <li key={index} className="text-gray-600">
                                <span className="font-bold text-gray-800">{platillo.cantidad}</span>{" "}
                                {nombreMostrado}
                            </li>
                        )
                    })}
                </ul>

                {/** Total de la orden. */}
                <p className="text-gray-700 font-bold text-lg mb-4">
                    Total a Pagar: ${orden.total}
                </p>

                {/** Formulario para definir el tiempo de entrega. */}
                {orden.tiempoentrega === 0 && (
                    <div className="space-y-4">
                        <label className="block">
                            <span className="block text-gray-700 text-sm font-bold mb-2">
                                Tiempo de Entrega
                            </span>

                            {/** Select con opciones fijas de tiempo de entrega. */}
                            <select
                                className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight shadow-sm cursor-pointer focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                                value={String(tiempoentrega)}
                                onChange={(e) => guardarTiempoEntrega(parseInt(e.target.value, 10) || 0)}
                            >
                                <option value="0">Seleccione el tiempo</option>
                                <option value="5">5 minutos</option>
                                <option value="10">10 minutos</option>
                                <option value="15">15 minutos</option>
                                <option value="20">20 minutos</option>
                            </select>
                        </label>

                        <button
                            onClick={() => definirTiempo(orden.id)}
                            type="button"
                            disabled={tiempoentrega === 0}
                            className="bg-gray-800 hover:bg-gray-900 w-full p-2 text-white uppercase font-bold rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Definir Tiempo
                        </button>
                    </div>
                )}

                {/** Tiempo de entrega ya definido. */}
                {orden.tiempoentrega > 0 && (
                    <p className="text-gray-700 mb-4">
                        Tiempo de Entrega:
                        <span className="font-bold"> {orden.tiempoentrega} Minutos</span>
                    </p>
                )}

                {/** Botón para marcar la orden como lista. */}
                {!orden.completado && orden.tiempoentrega > 0 && (
                    <button
                        type="button"
                        className="bg-blue-800 hover:bg-blue-700 w-full p-2 text-white uppercase font-bold rounded cursor-pointer"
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
