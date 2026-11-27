import Orden from "../ui/Orden";
import Spinner from "../ui/Spinner";
import { useOrdenes } from "../../hooks/useOrdenes";

/**
 * Componente Ordenes.
 *
 * Muestra las órdenes pendientes de la colección 'ordenes' de Firestore,
 * ordenadas de más antigua a más reciente para que la cocina las atienda en FIFO.
 * La suscripción en tiempo real vive en el hook useOrdenes.
 */
const Ordenes = () => {

    // Órdenes no completadas, con su estado de carga y de error.
    const { ordenes, cargando, error, aviso } = useOrdenes(false);

    return (
    <>
        <h1 className="text-3xl font-light mb-4">Órdenes</h1>

        {/** Aviso no bloqueante: algunas órdenes se omitieron. */}
        {aviso && (
            <p
                className="mb-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-3 text-sm"
                role="status"
            >
                {aviso}
            </p>
        )}

        {cargando ? (
            <Spinner texto="Cargando órdenes..." />
        ) : error ? (
            <p className="text-red-600 text-center">{error}</p>
        ) : ordenes.length === 0 ? (
            <p className="text-gray-600 text-center">No hay órdenes pendientes.</p>
        ) : (
            <div className="sm:flex sm:flex-wrap -mx-3">
                {ordenes.map((orden) => (
                    <Orden
                        key={orden.id}
                        orden={orden}
                    />
                ))}
            </div>
        )}
    </>
    );
};

export default Ordenes;
