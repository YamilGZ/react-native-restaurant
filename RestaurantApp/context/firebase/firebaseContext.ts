import { createContext } from "react";
import type { FirebaseApp } from "firebase/app";
import type { Firestore } from "firebase/firestore";

import type { Producto } from '../../types';

/** Instancia de Firebase que expone el contexto. */
export interface FirebaseInstance {
    app: FirebaseApp
    db: Firestore
}

export interface FirebaseContextType {
    menu: Producto[]
    cargando: boolean
    error: string | null
    firebase: FirebaseInstance
}

const FirebaseContext = createContext<FirebaseContextType | null>(null);

export default FirebaseContext;
