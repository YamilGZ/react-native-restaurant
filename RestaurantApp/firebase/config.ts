import type { FirebaseOptions } from 'firebase/app'

import env from '../env';

const requiredVars = [
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_STORAGE_BUCKET',
  'FIREBASE_MESSAGING_SENDER_ID',
  'FIREBASE_APP_ID',
] as const;

// env.js lo genera scripts/build-env.js a partir de .env. Se tipa como
// registro de strings para poder validar las claves de forma dinámica.
const valores = env as Record<string, string | undefined>;

const missing = requiredVars.filter(key => !valores[key]);

if (missing.length > 0) {
  throw new Error(
    `Faltan variables de entorno de Firebase: ${missing.join(', ')}. ` +
    'Copiá .env.example a .env, completá los valores y ejecutá node scripts/build-env.js'
  );
}

const firebaseConfig: FirebaseOptions = {
  apiKey: valores.FIREBASE_API_KEY,
  authDomain: valores.FIREBASE_AUTH_DOMAIN,
  projectId: valores.FIREBASE_PROJECT_ID,
  storageBucket: valores.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: valores.FIREBASE_MESSAGING_SENDER_ID,
  appId: valores.FIREBASE_APP_ID,
  measurementId: valores.FIREBASE_MEASUREMENT_ID,
};

export default firebaseConfig;
