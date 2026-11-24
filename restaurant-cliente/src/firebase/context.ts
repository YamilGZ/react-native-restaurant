import { createContext, useContext } from "react";
import firebase from './firebase'

export type FirebaseContextType = {
    firebase: typeof firebase
}

const FirebaseContext = createContext<FirebaseContextType | null>(null);

export const useFirebase = () => {
    const context = useContext(FirebaseContext)

    if (!context) {
        throw new Error('useFirebase debe usarse dentro de FirebaseContext.Provider')
    }

    return context
}

export default FirebaseContext;
