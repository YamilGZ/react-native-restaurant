import OrdenFinalizada from "../ui/OrdenFinalizada";
import Spinner from "../ui/Spinner";
import { useOrdenes } from "../../hooks/useOrdenes";

/**
 * Componente OrdenesFinalizadas.
 *
 * Historial de seguimiento: muestra las órdenes ya completadas, de la más
 * reciente a la más antigua. Es de solo lectura; las acciones sobre una
 * orden se hacen desde la pantalla Órdenes mientras sigue pendiente.
 */
const OrdenesFinalizadas = () => {

    // Órdenes completadas, con su estado de carga y de error.
    const { ordenes, cargando, error, aviso } = useOrdenes(true);

    return (
    <>
        <h1 className="text-3xl font-light mb-4">Órdenes Finalizadas</h1>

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
            <Spinner texto="Cargando órdenes finalizadas..." />
        ) : error ? (
            <p className="text-red-600 text-center">{error}</p>
        ) : ordenes.length === 0 ? (
            <p className="text-gray-600 text-center">No hay órdenes finalizadas todavía.</p>
        ) : (
            <>
                {/** Cantidad de órdenes en el historial. */}
                <p className="text-gray-600 mb-4">
                    {ordenes.length} {ordenes.length === 1 ? 'orden finalizada' : 'órdenes finalizadas'}
                </p>

                <div className="sm:flex sm:flex-wrap -mx-3">
                    {ordenes.map((orden) => (
                        <OrdenFinalizada
                            key={orden.id}
                            orden={orden}
                        />
                    ))}
                </div>
            </>
        )}
    </>
    );
};

export default OrdenesFinalizadas;
