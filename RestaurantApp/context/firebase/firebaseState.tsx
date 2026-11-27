import React, { useEffect, useReducer, useState } from "react";
import { collection, query, where, onSnapshot } from 'firebase/firestore';

import firebase from '../../firebase'
import FirebaseReducer from "./firebaseReducer";
import FirebaseContext from "./firebaseContext";
import { OBTENER_PRODUCTOS_EXITO } from '../../types'
import type { EstadoFirebase, Producto } from '../../types'

interface FirebaseStateProps {
    children: React.ReactNode
}

const initialState: EstadoFirebase = {
    menu: []
}

const FirebaseState = ({ children }: FirebaseStateProps) => {

    // use reducer con dispatch para ejecutar las funciones
    const [ state, dispatch ] = useReducer(FirebaseReducer, initialState);

    // Indica si la primera lectura del menú todavía no terminó
    const [ cargando, guardarCargando ] = useState(true);

    // Mensaje de error de lectura. Sin esto, un fallo de reglas o de red se
    // muestra igual que un menú vacío.
    const [ error, guardarError ] = useState<string | null>(null);

    /**
     * Se suscribe una sola vez a los productos disponibles en Firestore.
     *
     * - La suscripción vive mientras el Provider esté montado.
     * - Se desuscribe al desmontar para no acumular listeners.
     * - cargando pasa a false con la primera respuesta, incluso si el menú está vacío.
     * - si la lectura falla, 'error' queda con un mensaje para que la pantalla
     *   no lo muestre como un menú vacío.
     */
    useEffect(() => {
        const productosRef = collection(firebase.db, 'productos');
        // Traer solo los productos con existencia
        const q = query(productosRef, where('existencia', '==', true));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const platillos: Producto[] = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Producto[];

            // ordenar por categoria (tolerante a documentos sin el campo)
            platillos.sort((a, b) => (a.categoria ?? '').localeCompare(b.categoria ?? ''));

            dispatch({
                type: OBTENER_PRODUCTOS_EXITO,
                payload: platillos
            });

            guardarError(null);
            guardarCargando(false);
        }, (err) => {
            console.error('Error al leer el menú:', err);
            guardarError('No se pudo cargar el menú. Revisa tu conexión e inténtalo de nuevo.');
            guardarCargando(false);
        });

        return unsubscribe;
    }, []);

    return (
        <FirebaseContext.Provider
            value={{
                menu: state.menu,
                cargando,
                error,
                firebase
            }}
        >
            {children}
        </FirebaseContext.Provider>
    )
}

export default FirebaseState;
