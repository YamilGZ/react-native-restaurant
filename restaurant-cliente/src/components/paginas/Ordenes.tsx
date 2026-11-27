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
            try {
                // Mapea cada documento a un objeto OrdenData, combinando doc.id con doc.data().
                const ordenesLeidas: OrdenData[] = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                })) as OrdenData[];

                // Ordena en memoria: más antiguas primero.
                guardarOrdenes(ordenesLeidas.sort(ordenarPorAntiguedad));
                setError(null);
            } catch (err) {
                // Cualquier documento con un formato inesperado no debe dejar la pantalla colgada.
                console.error("Error al procesar las órdenes:", err);
                setError("Algunas órdenes tienen un formato inesperado.");
            } finally {
                setCargando(false);
            }
        }, (err) => {
            // Si falla la lectura se muestra el error en pantalla.
            console.error("Error al leer órdenes:", err);
            setError("No se pudieron cargar las órdenes. Verificá tu conexión o las reglas de Firestore.");
            setCargando(false);
        });

        // Función de limpieza: cancela la suscripción cuando el componente se desmonta
        // o cuando cambia firebase.db.
        return unsubscribe;
    }, [firebase.db]);

    return (
    <>
        <h1 className="text-3xl font-light mb-4">Órdenes</h1>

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
