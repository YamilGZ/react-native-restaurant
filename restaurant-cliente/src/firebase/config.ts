import type { FirebaseOptions } from 'firebase/app'

// Lista de variables de entorno obligatorias para inicializar Firebase.
const requiredVars = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID',
] as const

// Detecta cuáles variables faltan en el archivo .env.
const missingVars = requiredVars.filter(key => !import.meta.env[key])

// Si falta alguna variable obligatoria, la app falla inmediatamente con un mensaje claro.
if (missingVars.length > 0) {
    throw new Error(
        `Faltan variables de entorno de Firebase: ${missingVars.join(', ')}. ` +
        'Copiá .env.example a .env y completá los valores.'
    )
}

/**
 * Configuración de Firebase.
 *
 * Toma los valores desde variables de entorno con prefijo VITE_,
 * que Vite inyecta en el bundle en tiempo de build.
 */
const firebaseConfig: FirebaseOptions = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

export default firebaseConfig
