import type { QueryDocumentSnapshot, Timestamp } from 'firebase/firestore'

// Tipado de cada platillo dentro de una orden.
export type PlatilloEnOrden = {
    cantidad: number
    nombre: string
}

// Tipado de un documento de la colección 'ordenes'.
// Se agrega 'id' porque no viene en doc.data(); se obtiene de doc.id.
// Las fechas son opcionales porque los documentos antiguos pueden no tenerlas.
export type OrdenData = {
    id: string
    orden: PlatilloEnOrden[]
    total: number
    tiempoentrega: number
    completado: boolean
    // Puede venir como Timestamp de Firestore (si se guarda con serverTimestamp)
    // o como número en milisegundos (si la app móvil guarda con Date.now()).
    creado?: Timestamp | number
    // Momento en que se marcó como lista. Las órdenes finalizadas antes de
    // que existiera este campo no lo tienen.
    completadoEn?: Timestamp | number
}

/**
 * Convierte un campo de fecha a milisegundos, sea Timestamp o número.
 *
 * Devuelve undefined si el valor no es reconocible.
 */
export const aMilisegundos = (fecha: Timestamp | number | undefined): number | undefined => {
    if (typeof fecha === 'number') {
        return Number.isFinite(fecha) ? fecha : undefined
    }

    if (fecha && typeof fecha.toMillis === 'function') {
        return fecha.toMillis()
    }

    return undefined
}

/**
 * Ordena las órdenes por antigüedad (más antiguas primero), para que la
 * cocina las atienda en FIFO.
 *
 * - Las que tienen el campo 'creado' quedan primero, ordenadas de más antigua a más reciente.
 * - Las que no tienen 'creado' quedan al final, ordenadas por ID.
 */
export const ordenarPorAntiguedad = (a: OrdenData, b: OrdenData): number => {
    const tiempoA = aMilisegundos(a.creado)
    const tiempoB = aMilisegundos(b.creado)

    if (tiempoA !== undefined && tiempoB !== undefined) {
        return tiempoA - tiempoB
    }

    if (tiempoA !== undefined && tiempoB === undefined) return -1
    if (tiempoA === undefined && tiempoB !== undefined) return 1

    return a.id.localeCompare(b.id)
}

/**
 * Ordena las órdenes finalizadas por fecha de finalización, de la más
 * reciente a la más antigua.
 *
 * Usa 'completadoEn' y, si la orden es anterior a ese campo, 'creado'.
 */
export const ordenarPorFinalizacion = (a: OrdenData, b: OrdenData): number => {
    const tiempoA = aMilisegundos(a.completadoEn) ?? aMilisegundos(a.creado)
    const tiempoB = aMilisegundos(b.completadoEn) ?? aMilisegundos(b.creado)

    if (tiempoA !== undefined && tiempoB !== undefined) {
        return tiempoB - tiempoA
    }

    if (tiempoA !== undefined && tiempoB === undefined) return -1
    if (tiempoA === undefined && tiempoB !== undefined) return 1

    return b.id.localeCompare(a.id)
}

/**
 * Comprueba que un elemento de 'orden' tenga la forma que esperan las tarjetas.
 *
 * Los documentos editados a mano pueden traer nulls, ítems sin nombre o
 * cantidades que no son números; cualquiera de esos casos rompería el render.
 */
const esPlatilloValido = (item: unknown): item is PlatilloEnOrden => {
    if (typeof item !== 'object' || item === null) {
        return false
    }

    const { cantidad, nombre } = item as Partial<PlatilloEnOrden>

    // La app móvil acota la cantidad a 1-10; un 0, un negativo o una fracción
    // solo puede venir de un documento editado a mano.
    return typeof nombre === 'string' &&
        nombre.trim() !== '' &&
        typeof cantidad === 'number' &&
        Number.isInteger(cantidad) &&
        cantidad > 0
}

/**
 * Convierte un documento de 'ordenes' en un OrdenData.
 *
 * Devuelve null si no tiene una lista de platillos que se pueda mostrar: sin
 * ella la tarjeta no aporta nada, así que la orden se descarta en lugar de
 * romper la pantalla. Los campos se arman uno por uno para no arrastrar datos
 * con otra forma.
 */
export const leerOrden = (docSnapshot: QueryDocumentSnapshot): OrdenData | null => {
    const data = docSnapshot.data()

    if (!Array.isArray(data.orden)) {
        return null
    }

    // Se descartan los ítems inválidos y, si no queda ninguno, la orden entera.
    const platillos = (data.orden as unknown[]).filter(esPlatilloValido)

    if (platillos.length === 0) {
        return null
    }

    return {
        id: docSnapshot.id,
        orden: platillos,
        total: typeof data.total === 'number' ? data.total : 0,
        tiempoentrega: typeof data.tiempoentrega === 'number' ? data.tiempoentrega : 0,
        completado: data.completado === true,
        creado: data.creado as Timestamp | number | undefined,
        completadoEn: data.completadoEn as Timestamp | number | undefined,
    }
}
