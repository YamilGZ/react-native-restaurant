import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where, Timestamp } from "firebase/firestore";
import { useFirebase } from "../../firebase";
import Orden from "../ui/Orden";
import Spinner from "../ui/Spinner";

// Tipado de cada platillo dentro de una orden.
type PlatilloEnOrden = {
    cantidad: number
    nombre: string
}

// Tipado del documento de la colección 'ordenes'.
// Se agrega 'id' porque no viene en doc.data(); se obtiene de doc.id.
// 'creado' es opcional porque los documentos antiguos pueden no tenerlo.
type OrdenData = {
    id: string
    orden: PlatilloEnOrden[]
    total: number
    tiempoentrega: number
    completado: boolean
    // Puede venir como Timestamp de Firestore (si se guarda con serverTimestamp)
    // o como número en milisegundos (si la app móvil guarda con Date.now()).
    creado?: Timestamp | number
}

/**
 * Convierte el campo 'creado' a milisegundos, sea Timestamp o número.
 *
 * Devuelve undefined si el valor no es reconocible.
 */
const aMilisegundos = (creado: Timestamp | number | undefined): number | undefined => {
    if (typeof creado === 'number') {
        return Number.isFinite(creado) ? creado : undefined
    }

    if (creado && typeof creado.toMillis === 'function') {
        return creado.toMillis()
    }

    return undefined
}

/**
 * Ordena las órdenes por antigüedad.
 *
 * - Las que tienen el campo 'creado' quedan primero, ordenadas de más antigua a más reciente.
 * - Las que no tienen 'creado' quedan al final, ordenadas por ID.
 */
const ordenarPorAntiguedad = (a: OrdenData, b: OrdenData): number => {
    const tiempoA = aMilisegundos(a.creado)
    const tiempoB = aMilisegundos(b.creado)

    if (tiempoA !== undefined && tiempoB !== undefined) {
        return tiempoA - tiempoB
    }

    if (tiempoA !== undefined && tiempoB === undefined) return -1
    if (tiempoA === undefined && tiempoB !== undefined) return 1

    return a.id.localeCompare(b.id)
}

/**
 * Componente Ordenes.
 *
 * Muestra las órdenes pendientes de la colección 'ordenes' de Firestore,
 * ordenadas de más antigua a más reciente para que la cocina las atienda en FIFO.
 * Se suscribe en tiempo real para reflejar cambios automáticamente.
 */
const Ordenes = () => {

    // Acceso a la instancia de Firebase a través del contexto.
    const { firebase } = useFirebase();

    // Estado con el listado de órdenes pendientes.
    const [ordenes, guardarOrdenes] = useState<OrdenData[]>([]);

    // Estado que indica si la primera lectura todavía no terminó.
    const [cargando, setCargando] = useState(true);

    // Estado para mostrar errores de lectura en la UI.
    const [error, setError] = useState<string | null>(null);

    // Aviso no bloqueante: hay órdenes que se omitieron por tener otro formato.
    const [aviso, setAviso] = useState<string | null>(null);

    /**
     * useEffect que se suscribe a las órdenes no completadas.
     *
     * - 'where' filtra los documentos donde completado == false.
     * - El ordenamiento se hace en memoria con ordenarPorAntiguedad,
     *   para no depender de un índice compuesto ni de que todos los documentos
     *   tengan el campo 'creado'.
     * - 'onSnapshot' escucha cambios en tiempo real.
     * - Se desuscribe al desmontar para evitar fugas de memoria.
     */
    useEffect(() => {
        // Construye la consulta: solo órdenes no completadas.
        const q = query(
            collection(firebase.db, "ordenes"),
            where("completado", "==", false)
        );

        // onSnapshot recibe un snapshot cada vez que la colección cambia.
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const ordenesLeidas: OrdenData[] = [];
            let descartadas = 0;

            for (const docSnapshot of snapshot.docs) {
                const data = docSnapshot.data();

                // Una orden sin la lista de platillos no se puede renderizar
                // (Orden.tsx recorre 'orden'), así que se omite en lugar de
                // romper toda la pantalla. Se arma el objeto campo por campo
                // para no arrastrar datos con otra forma.
                if (!Array.isArray(data.orden)) {
                    descartadas++;
                    continue;
                }

                ordenesLeidas.push({
                    id: docSnapshot.id,
                    orden: data.orden as PlatilloEnOrden[],
                    total: typeof data.total === 'number' ? data.total : 0,
                    tiempoentrega: typeof data.tiempoentrega === 'number' ? data.tiempoentrega : 0,
                    completado: data.completado === true,
                    creado: data.creado as Timestamp | number | undefined,
                });
            }

            if (descartadas > 0) {
                console.warn(`Se omitieron ${descartadas} orden(es) con un formato inesperado.`);
            }

            // Ordena en memoria: más antiguas primero.
            guardarOrdenes(ordenesLeidas.sort(ordenarPorAntiguedad));
            setAviso(
                descartadas > 0
                    ? `Se omitieron ${descartadas} ${descartadas === 1 ? 'orden con un formato inesperado' : 'órdenes con un formato inesperado'}.`
                    : null
            );
            setError(null);
            setCargando(false);
        }, (err) => {
            // Si falla la lectura se muestra el error en pantalla.
            console.error("Error al leer órdenes:", err);
            setError("No se pudieron cargar las órdenes. Verificá tu conexión o las reglas de Firestore.");
            setAviso(null);
            setCargando(false);
        });

        // Función de limpieza: cancela la suscripción cuando el componente se desmonta
        // o cuando cambia firebase.db.
        return unsubscribe;
    }, [firebase.db]);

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
