import type { QueryDocumentSnapshot } from 'firebase/firestore'

// Tipado de un documento de la colección 'productos'.
// Se agrega 'id' porque no viene en doc.data(); se obtiene de doc.id.
export type Producto = {
    id: string
    nombre: string
    precio: number
    categoria: string
    descripcion: string
    imagen: string
    existencia: boolean
}

/**
 * Convierte un documento de 'productos' en un Producto.
 *
 * Devuelve null si no tiene nombre: sin él no hay tarjeta que mostrar.
 * El resto de los campos se normaliza para que la tarjeta y el selector de
 * disponibilidad no reciban undefined aunque el documento se haya editado a
 * mano o venga de una versión anterior.
 */
export const leerProducto = (docSnapshot: QueryDocumentSnapshot): Producto | null => {
    const data = docSnapshot.data()

    if (typeof data.nombre !== 'string' || data.nombre.trim() === '') {
        return null
    }

    return {
        id: docSnapshot.id,
        nombre: data.nombre,
        precio: typeof data.precio === 'number' ? data.precio : 0,
        categoria: typeof data.categoria === 'string' ? data.categoria : '',
        descripcion: typeof data.descripcion === 'string' ? data.descripcion : '',
        imagen: typeof data.imagen === 'string' ? data.imagen : '',
        // Si falta el campo se considera no disponible, igual que la consulta
        // de la app móvil, que solo trae los productos con existencia == true.
        existencia: data.existencia === true,
    }
}
