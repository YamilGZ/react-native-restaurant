import { initializeApp, type FirebaseApp } from 'firebase/app';
import firebaseConfig from './config';

class Firebase {

    app: FirebaseApp

    constructor() {
        this.app = initializeApp(firebaseConfig)
    }
}

const firebase = new Firebase();

export default firebase;