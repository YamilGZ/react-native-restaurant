import { createContext, useContext } from "react";
import firebase from './firebase'

// Tipo del valor expuesto por el contexto: la instancia singleton de Firebase.
export type FirebaseContextType = {
    firebase: typeof firebase
}

// Contexto de Firebase. Inicialmente es null hasta que el Provider lo envuelva.
const FirebaseContext = createContext<FirebaseContextType | null>(null);

/**
 * Hook useFirebase.
 *
 * Permite acceder a la instancia de Firebase desde cualquier componente
 * que esté dentro de FirebaseContext.Provider.
 * Lanza un error si se usa fuera del provider.
 */
export const useFirebase = () => {
    const context = useContext(FirebaseContext)

    if (!context) {
        throw new Error('useFirebase debe usarse dentro de FirebaseContext.Provider')
    }

    return context
}

export default FirebaseContext;
