import React,{ useReducer } from "react";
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

    // use reducer con dispcht para ejecutar las funciones
    const [ state, dispatch ] = useReducer(FirebaseReducer, initialState);

    // Funcion que se ejecuta para traer los productos
    const obtenerProductos = () => {
        dispatch({
            type: OBTENER_PRODUCTOS_EXITO
        });

        // consultar firebase
        const productosRef = collection(firebase.db, 'productos');
        const q = query(productosRef, where('existencia', '==', true)); // traer solo los que esten en existencia
        onSnapshot(q, manejarSnapshot);

        function manejarSnapshot(snapshot) {
            let platillos = snapshot.docs.map(doc => {
                return {
                    id: doc.id,
                    ...doc.data()
                }
            });

            // ordenar por categoria
            platillos = platillos.sort((a, b) => a.categoria.localeCompare(b.categoria));

            // tenemos resultados 
            dispatch({
                type: OBTENER_PRODUCTOS_EXITO,
                payload: platillos
            });
        }
    }

    return (
        <FirebaseContext.Provider
            value={{
                menu: state.menu,
                firebase,
                obtenerProductos
            }}
        >
            {props.children}
        </FirebaseContext.Provider>
    )
}

export default FirebaseState;