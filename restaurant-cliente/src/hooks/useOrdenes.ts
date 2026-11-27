import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'

import { useFirebase } from '../firebase'
import { leerOrden, ordenarPorAntiguedad, ordenarPorFinalizacion } from '../utils/ordenes'
import type { OrdenData } from '../utils/ordenes'

type UseOrdenesResultado = {
    ordenes: OrdenData[]
    cargando: boolean
    error: string | null
    aviso: string | null
}

/**
 * Suscribe en tiempo real a las órdenes de Firestore según su estado.
 *
 * @param completado - false para las pendientes (pantalla Órdenes),
 *                      true para las finalizadas (pantalla de seguimiento).
 *
 * - Filtra con 'where' por el campo completado.
 * - Ordena en memoria para no depender de índices compuestos ni de que todos
 *   los documentos tengan el campo 'creado'.
 * - Descartar los documentos sin formato válido evita que un solo documento
 *   roto tumbe la pantalla.
 * - Se desuscribe al desmontar para evitar fugas de memoria.
 */
export const useOrdenes = (completado: boolean): UseOrdenesResultado => {
    // Acceso a la instancia de Firebase a través del contexto.
    const { firebase } = useFirebase()

    const [ordenes, guardarOrdenes] = useState<OrdenData[]>([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [aviso, setAviso] = useState<string | null>(null)

    useEffect(() => {
        const q = query(
            collection(firebase.db, 'ordenes'),
            where('completado', '==', completado)
        )

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const leidas: OrdenData[] = []
            let descartadas = 0

            for (const docSnapshot of snapshot.docs) {
                const orden = leerOrden(docSnapshot)

                if (!orden) {
                    descartadas++
                    continue
                }

                leidas.push(orden)
            }

            if (descartadas > 0) {
                console.warn(`Se omitieron ${descartadas} orden(es) con un formato inesperado.`)
            }

            // Pendientes: más antiguas primero. Finalizadas: más recientes primero.
            const ordenar = completado ? ordenarPorFinalizacion : ordenarPorAntiguedad
            guardarOrdenes(leidas.sort(ordenar))

            setAviso(
                descartadas > 0
                    ? `Se omitieron ${descartadas} ${descartadas === 1 ? 'orden con un formato inesperado' : 'órdenes con un formato inesperado'}.`
                    : null
            )
            setError(null)
            setCargando(false)
        }, (err) => {
            console.error('Error al leer órdenes:', err)
            setError('No se pudieron cargar las órdenes. Verificá tu conexión o las reglas de Firestore.')
            setAviso(null)
            setCargando(false)
        })

        return unsubscribe
    }, [firebase.db, completado])

    return { ordenes, cargando, error, aviso }
}
