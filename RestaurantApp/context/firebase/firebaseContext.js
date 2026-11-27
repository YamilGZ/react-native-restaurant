import { createContext, useContext } from "react";

// Valor por defecto null: fuera del Provider el contexto no es undefined,
// así el error es explícito en vez de un "cannot destructure" críptico.
const FirebaseContext = createContext(null);

/**
 * Hook useFirebase.
 *
 * Devuelve el valor del contexto de Firebase (menú, estado de carga e instancia).
 * Lanza un error claro si se usa fuera de FirebaseState.
 */
export const useFirebase = () => {
    const context = useContext(FirebaseContext);

    if (!context) {
        throw new Error('useFirebase debe usarse dentro de FirebaseState');
    }

    return context;
}

export default FirebaseContext;
