import React, { useEffect, useReducer, useState } from "react";
import { collection, query, where, onSnapshot } from 'firebase/firestore';

import firebase from '../../firebase'
import FirebaseReducer from "./firebaseReducer";
import FirebaseContext from "./firebaseContext";
import { OBTENER_PRODUCTOS_EXITO } from '../../types/index'

const FirebaseState = props => {

    // crear state inicial
    const initialState = {
        menu: []
    }

    // use reducer con dispatch para ejecutar las funciones
    const [ state, dispatch ] = useReducer(FirebaseReducer, initialState);

    // Indica si la primera lectura del menú todavía no terminó
    const [ cargando, guardarCargando ] = useState(true);

    /**
     * Se suscribe una sola vez a los productos disponibles en Firestore.
     *
     * - La suscripción vive mientras el Provider esté montado.
     * - Se desuscribe al desmontar para no acumular listeners
     *   (antes se creaba uno nuevo en cada llamada a obtenerProductos).
     * - cargando pasa a false con la primera respuesta, incluso si el menú está vacío.
     */
    useEffect(() => {
        const productosRef = collection(firebase.db, 'productos');
        // Traer solo los productos con existencia
        const q = query(productosRef, where('existencia', '==', true));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const platillos = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // ordenar por categoria (tolerante a documentos sin el campo)
            platillos.sort((a, b) => (a.categoria ?? '').localeCompare(b.categoria ?? ''));

            dispatch({
                type: OBTENER_PRODUCTOS_EXITO,
                payload: platillos
            });

            guardarCargando(false);
        }, (error) => {
            console.error('Error al leer el menú:', error);
            guardarCargando(false);
        });

        return unsubscribe;
    }, []);

    return (
        <FirebaseContext.Provider
            value={{
                menu: state.menu,
                cargando,
                firebase
            }}
        >
            {props.children}
        </FirebaseContext.Provider>
    )
}

export default FirebaseState;
