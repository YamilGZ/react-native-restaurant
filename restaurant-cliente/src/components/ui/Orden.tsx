import { useState } from "react";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { useFirebase } from "../../firebase";
import { pluralizarNombre } from "../../utils/pluralizar";
import { confirmarAccion } from "../../utils/alertas";
import type { OrdenData } from "../../utils/ordenes";

type OrdenProps = {
    orden: OrdenData
}

/**
 * Componente Orden.
 *
 * Muestra una orden pendiente y permite:
 * - Definir (o corregir) el tiempo de entrega en minutos.
 * - Marcar la orden como lista (completada).
 */
const Orden = ({ orden }: OrdenProps) => {

    // Estado local para el input de tiempo de entrega.
    const [tiempoentrega, guardarTiempoEntrega] = useState(0);

    // Indica si el formulario de tiempo está visible para corregir uno ya definido.
    const [editandoTiempo, setEditandoTiempo] = useState(false);

    // Deshabilita los botones mientras Firestore escribe.
    const [guardando, setGuardando] = useState(false);

    // Error de escritura visible en la tarjeta (antes solo iba a la consola).
    const [error, setError] = useState<string | null>(null);

    // Acceso a Firestore a través del contexto de Firebase.
    const { firebase } = useFirebase();

    // Documentos viejos pueden no tener 'tiempoentrega': se tratan como pendientes.
    const tiempoActual = typeof orden.tiempoentrega === 'number' ? orden.tiempoentrega : 0;

    // Indica si la orden aún no tiene tiempo de entrega asignado.
    const esPendiente = tiempoActual === 0

    // El formulario se muestra si falta el tiempo o si se está corrigiendo.
    const mostrarFormulario = esPendiente || editandoTiempo;

    /**
     * Guarda el tiempo de entrega definido en Firestore.
     *
     * Valida que sea un número entero mayor a 0 antes de escribir.
     * El 0 se reserva para "sin tiempo asignado", por eso no es un valor válido.
     */
    const definirTiempo = async (id: string) => {
        // Validación: el tiempo de entrega debe ser mayor a 0.
        if (!Number.isInteger(tiempoentrega) || tiempoentrega <= 0) {
            setError('Seleccioná un tiempo de entrega mayor a 0.');
            return;
        }

        setError(null);
        setGuardando(true);

        try {
            await updateDoc(doc(firebase.db, "ordenes", id), {
                tiempoentrega,
                // 'tiempoinicio' marca desde cuándo corre el plazo. La app móvil
                // calcula el objetivo como tiempoinicio + tiempoentrega × 60 s.
                // Sin este campo usaba la creación de la orden, y definir el
                // tiempo con demora hacía que el cliente viera "ESTA LISTA"
                // de inmediato.
                tiempoinicio: serverTimestamp(),
            });

            setEditandoTiempo(false);
        } catch (err) {
            console.error("Error al definir tiempo:", err);
            setError('No se pudo guardar el tiempo. Verificá tu conexión o las reglas de Firestore.');
        } finally {
            setGuardando(false);
        }
    };

    /**
     * Marca la orden como completada en Firestore.
     */
    const completarOrden = async (id: string) => {
        // La acción no se puede deshacer y la orden sale de la lista de pendientes.
        const confirmado = await confirmarAccion(
            '¿Marcar la orden como lista?',
            'Dejará de aparecer en pendientes y pasará a Órdenes Finalizadas.',
            'Marcar como lista'
        );

        if (!confirmado) {
            return;
        }

        setError(null);
        setGuardando(true);

        try {
            await updateDoc(doc(firebase.db, "ordenes", id), {
                completado: true,
                // Queda registrado cuándo se terminó, para la pantalla de seguimiento.
                completadoEn: serverTimestamp(),
            });
        } catch (err) {
            console.error("Error al completar orden:", err);
            setError('No se pudo marcar la orden como lista. Verificá tu conexión o las reglas de Firestore.');
        } finally {
            setGuardando(false);
        }
    };

    // Abre el formulario con el tiempo actual precargado, para corregirlo.
    const abrirEdicionTiempo = () => {
        guardarTiempoEntrega(tiempoActual);
        setEditandoTiempo(true);
        setError(null);
    };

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

                {/** Formulario para definir o corregir el tiempo de entrega. */}
                {mostrarFormulario && (
                    <div className="space-y-4">
                        <label className="block">
                            <span className="block text-gray-700 text-sm font-bold mb-2">
                                Tiempo de Entrega
                            </span>

                            {/** Select con opciones fijas de tiempo de entrega. */}
                            <select
                                className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight shadow-sm cursor-pointer focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                value={String(tiempoentrega)}
                                disabled={guardando}
                                onChange={(e) => guardarTiempoEntrega(parseInt(e.target.value, 10) || 0)}
                            >
                                <option value="0">Seleccione el tiempo</option>
                                <option value="5">5 minutos</option>
                                <option value="10">10 minutos</option>
                                <option value="15">15 minutos</option>
                                <option value="20">20 minutos</option>
                            </select>
                        </label>

                        <div className="flex gap-2">
                            <button
                                onClick={() => definirTiempo(orden.id)}
                                type="button"
                                disabled={guardando || tiempoentrega === 0}
                                className="bg-gray-800 hover:bg-gray-900 w-full p-2 text-white uppercase font-bold rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {guardando ? 'Guardando...' : editandoTiempo ? 'Actualizar Tiempo' : 'Definir Tiempo'}
                            </button>

                            {/** Cancelar solo tiene sentido si ya había un tiempo definido. */}
                            {editandoTiempo && (
                                <button
                                    type="button"
                                    disabled={guardando}
                                    onClick={() => {
                                        setEditandoTiempo(false);
                                        setError(null);
                                    }}
                                    className="bg-gray-500 hover:bg-gray-600 px-3 text-white uppercase font-bold rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Cancelar
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/** Tiempo de entrega ya definido. */}
                {!mostrarFormulario && (
                    <p className="text-gray-700 mb-4">
                        Tiempo de Entrega:
                        <span className="font-bold"> {tiempoActual} Minutos</span>
                    </p>
                )}

                {/** Acciones sobre una orden con tiempo definido. */}
                {!mostrarFormulario && !orden.completado && (
                    <div className="space-y-2">
                        <button
                            type="button"
                            className="bg-blue-800 hover:bg-blue-700 w-full p-2 text-white uppercase font-bold rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={guardando}
                            onClick={() => completarOrden(orden.id)}
                        >
                            {guardando ? 'Guardando...' : 'Marcar como lista'}
                        </button>

                        <button
                            type="button"
                            className="w-full p-2 text-blue-800 uppercase font-bold rounded cursor-pointer hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={guardando}
                            onClick={abrirEdicionTiempo}
                        >
                            Cambiar Tiempo
                        </button>
                    </div>
                )}

                {/** Error de escritura, visible para quien opera el panel. */}
                {error && (
                    <p className="mt-3 text-sm text-red-700 font-semibold" role="alert">
                        {error}
                    </p>
                )}
            </div>
        </div>
    );
};

export default Orden;
