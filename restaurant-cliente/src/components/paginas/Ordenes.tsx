import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useFirebase } from "../../firebase";
import Orden from "../ui/Orden";
import Spinner from "../ui/Spinner";

// Tipado del documento de la colección 'ordenes'.
// Se agrega 'id' porque no viene en doc.data(); se obtiene de doc.id.
type PlatilloEnOrden = {
    cantidad: number
    nombre: string
}

type OrdenData = {
    id: string
    orden: PlatilloEnOrden[]
    total: number
    tiempoentrega: number
    completado: boolean
}

/**
 * Componente Ordenes.
 *
 * Muestra las órdenes pendientes de la colección 'ordenes' de Firestore.
 * Se suscribe en tiempo real para reflejar cambios automáticamente.
 */
const Ordenes = () => {

    // Acceso a la instancia de Firebase a través del contexto.
    const { firebase } = useFirebase();

    // Estado con el listado de órdenes pendientes.
    const [ordenes, guardarOrdenes] = useState<OrdenData[]>([]);

    // Estado que indica si la primera lectura todavía no terminó.
    const [cargando, setCargando] = useState(true);

    /**
     * useEffect que se suscribe a las órdenes no completadas.
     *
     * - 'query' + 'where' filtran los documentos donde completado == false.
     * - 'onSnapshot' escucha cambios en tiempo real.
     * - Se desuscribe al desmontar para evitar fugas de memoria.
     */
    useEffect(() => {
        // Construye la consulta: colección 'ordenes', solo las no completadas.
        const q = query(
            collection(firebase.db, "ordenes"),
            where("completado", "==", false)
        );

        // onSnapshot recibe un snapshot cada vez que la colección cambia.
        const unsubscribe = onSnapshot(q, (snapshot) => {
            // Mapea cada documento a un objeto OrdenData, combinando doc.id con doc.data().
            const ordenesLeidas: OrdenData[] = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            })) as OrdenData[];

            guardarOrdenes(ordenesLeidas);
            setCargando(false);
        }, (error) => {
            // Si falla la lectura se loguea y se oculta el mensaje de carga.
            console.error("Error al leer órdenes:", error);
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
