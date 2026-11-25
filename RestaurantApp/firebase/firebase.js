import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

import firebaseConfig from './config';

class Firebase {
    constructor() {
        this.app = getApps().length === 0
            ? initializeApp(firebaseConfig)
            : getApp();

        this.db = getFirestore(this.app);
    }
}

const firebase = new Firebase();
export default firebase;