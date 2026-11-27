/**
 * Barrel file de firebase.
 *
 * Centraliza las exportaciones del módulo para que otros archivos puedan importar
 * firebase, FirebaseContext y useFirebase desde una sola ruta: '../../firebase'.
 */
import firebase from "./firebase";
import FirebaseContext, { useFirebase } from "./context";

export { FirebaseContext, useFirebase }

export default firebase;
