import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getFirestore, type Firestore } from 'firebase/firestore'
import firebaseConfig from './config'

class Firebase {

    app: FirebaseApp
    db: Firestore

    constructor() {
        this.app = initializeApp(firebaseConfig)
        this.db = getFirestore(this.app)
    }
}

const firebase = new Firebase()

export default firebase