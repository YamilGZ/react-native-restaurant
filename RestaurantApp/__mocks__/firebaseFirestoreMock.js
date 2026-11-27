/**
 * Mock de 'firebase/firestore' para los tests.
 *
 * La app móvil se suscribe a Firestore con onSnapshot. En Jest (Node) no hay
 * XMLHttpRequest, y la capa WebChannel de Firestore revienta después de los
 * tests con "XMLHttpRequest is not defined". Este mock evita la red y devuelve
 * datos vacíos para que los componentes se rendericen sin conexión.
 */

const onSnapshot = jest.fn((ref, next) => {
    // Primer callback vacío: simula una colección o documento sin datos.
    if (typeof next === 'function') {
        next({
            docs: [],
            exists: () => false,
            data: () => ({}),
        });
    }

    // Función de desuscripción
    return () => {};
});

const getFirestore = jest.fn(() => ({}));
const collection = jest.fn(() => ({}));
const query = jest.fn(() => ({}));
const where = jest.fn(() => ({}));
const doc = jest.fn(() => ({ id: 'mock-id' }));
const setDoc = jest.fn(() => Promise.resolve());
const addDoc = jest.fn(() => Promise.resolve({ id: 'mock-id' }));
const updateDoc = jest.fn(() => Promise.resolve());
const serverTimestamp = jest.fn(() => ({ toMillis: () => Date.now() }));

module.exports = {
    getFirestore,
    collection,
    query,
    where,
    doc,
    setDoc,
    addDoc,
    updateDoc,
    serverTimestamp,
    onSnapshot,
};
