import { useState } from "react";
import OrdenFinalizada from "../ui/OrdenFinalizada";
import Spinner from "../ui/Spinner";
import { useOrdenes } from "../../hooks/useOrdenes";

// Cantidad de tarjetas que se muestran por vez (múltiplo de 3 para llenar la grilla).
const POR_PAGINA = 12;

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

    // Cuántas órdenes del historial se muestran. La consulta trae todas porque
    // limitar en el servidor exigiría un índice compuesto (completado + fecha),
    // pero así al menos el DOM no crece sin control con el historial.
    const [visibles, setVisibles] = useState(POR_PAGINA);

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
                {/** Cantidad de órdenes en el historial y cuántas se muestran. */}
                <p className="text-gray-600 mb-4">
                    {ordenes.length > visibles
                        ? `Mostrando ${visibles} de ${ordenes.length} órdenes finalizadas`
                        : `${ordenes.length} ${ordenes.length === 1 ? 'orden finalizada' : 'órdenes finalizadas'}`}
                </p>

                <div className="sm:flex sm:flex-wrap -mx-3">
                    {ordenes.slice(0, visibles).map((orden) => (
                        <OrdenFinalizada
                            key={orden.id}
                            orden={orden}
                        />
                    ))}
                </div>

                {/** El resto del historial se carga de a tandas. */}
                {ordenes.length > visibles && (
                    <div className="text-center mt-2">
                        <button
                            type="button"
                            onClick={() => setVisibles((actual) => actual + POR_PAGINA)}
                            className="bg-blue-800 hover:bg-blue-700 inline-block p-2 text-white uppercase font-bold rounded-2xl cursor-pointer"
                        >
                            Mostrar más
                        </button>
                    </div>
                )}
            </>
        )}
    </>
    );
};

export default OrdenesFinalizadas;
