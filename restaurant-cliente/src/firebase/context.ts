import { createContext } from "react";
import firebase from './firebase'

type FirebaseContextType = {
    firebase: typeof firebase
}

const FirebaseContext = createContext<FirebaseContextType | null>(null);

export default FirebaseContext;