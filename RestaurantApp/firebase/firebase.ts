import { initializeApp, getApps, getApp } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';

import firebaseConfig from './config';

class Firebase {
    app: FirebaseApp;
    db: Firestore;

    constructor() {
        this.app = getApps().length === 0
            ? initializeApp(firebaseConfig)
            : getApp();

        this.db = getFirestore(this.app);
    }
}

const firebase = new Firebase();
export default firebase;
