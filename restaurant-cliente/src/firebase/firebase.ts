import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getFirestore, type Firestore } from 'firebase/firestore'
import firebaseConfig from './config'

/**
 * Clase Firebase.
 *
 * Encapsula la inicialización de la app de Firebase y la instancia de Firestore.
 * Se crea como singleton: un único objeto compartido en toda la aplicación.
 */
class Firebase {

    // Referencia a la app de Firebase.
    app: FirebaseApp

    // Referencia a la base de datos Firestore.
    db: Firestore

    constructor() {
        // Inicializa la app con la configuración leída desde variables de entorno.
        this.app = initializeApp(firebaseConfig)

        // Obtiene la instancia de Firestore asociada a la app.
        this.db = getFirestore(this.app)
    }
}

// Singleton: una sola instancia para toda la aplicación.
const firebase = new Firebase()

export default firebase
