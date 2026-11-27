import { useState, useEffect } from 'react';
import { Link } from 'react-router'
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { useFirebase } from '../../firebase';
import Platillo from '../ui/Platillo';
import Spinner from '../ui/Spinner';
import { leerProducto } from '../../utils/productos';
import type { Producto } from '../../utils/productos';

/**
 * Componente Menu.
 *
 * Se encarga de:
 * 1. Obtener los platillos guardados en Firestore en tiempo real.
 * 2. Mostrarlos como tarjetas con imagen, nombre, precio, categoría y descripción.
 * 3. Ofrecer un botón para ir al formulario de nuevo platillo.
 */
const Menu = () => {

    // Acceso a la instancia de Firebase (app + db) a través del contexto.
    const { firebase } = useFirebase();

    // Estado con el listado de productos leídos de Firestore.
    const [productos, setProductos] = useState<Producto[]>([])

    // Estado que indica si la primera lectura todavía no terminó.
    const [cargando, setCargando] = useState(true)

    // Estado para mostrar errores de lectura en la UI, como en Ordenes:
    // sin esto un fallo de reglas o de red se ve igual que un menú vacío.
    const [error, setError] = useState<string | null>(null)

    // Aviso no bloqueante: hay productos que se omitieron por tener otro formato.
    const [aviso, setAviso] = useState<string | null>(null)

    /**
     * useEffect que se suscribe a cambios en la colección 'productos'.
     *
     * - 'query' + 'orderBy' ordena los documentos alfabéticamente por nombre.
     * - 'onSnapshot' escucha en tiempo real: si alguien agrega/edita/elimina
     *   un documento, este componente se actualiza automáticamente.
     * - Se desuscribe al desmontar el componente para evitar fugas de memoria.
     */
    useEffect(() => {
        // Construye la consulta: colección productos, ordenada por nombre ascendente.
        const q = query(
            collection(firebase.db, 'productos'),
            orderBy('nombre', 'asc')
        )

        // onSnapshot recibe un snapshot cada vez que la colección cambia.
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const docs: Producto[] = []
            let descartados = 0

            for (const docSnapshot of snapshot.docs) {
                const producto = leerProducto(docSnapshot)

                // Un producto sin nombre o con campos rotos se omite en lugar
                // de romper la pantalla al renderizar la tarjeta.
                if (!producto) {
                    descartados++
                    continue
                }

                docs.push(producto)
            }

            if (descartados > 0) {
                console.warn(`Se omitieron ${descartados} producto(s) con un formato inesperado.`)
            }

            // Actualiza el estado y oculta el mensaje de carga.
            setProductos(docs)
            setAviso(
                descartados > 0
                    ? `Se omitieron ${descartados} ${descartados === 1 ? 'platillo con un formato inesperado' : 'platillos con un formato inesperado'}.`
                    : null
            )
            setError(null)
            setCargando(false)
        }, (error) => {
            // Si falla la lectura (reglas, red, etc.) se avisa en pantalla.
            console.error('Error al leer productos:', error)
            setError('No se pudo cargar el menú. Verificá tu conexión o las reglas de Firestore.')
            setAviso(null)
            setCargando(false)
        })

        // Función de limpieza: cancela la suscripción cuando el componente se desmonta
        // o cuando cambia la dependencia firebase.db.
        return unsubscribe
    }, [firebase.db]);

    return (
    <>
        {/** Cabecera del menú: título a la izquierda, botón de agregar a la derecha. */}
        <div className="flex items-center justify-between mb-5">
            <h1 className="text-3xl font-light">Menú</h1>

            <Link
                to='/nuevo-platillo'
                className='bg-blue-800 hover:bg-blue-700 inline-block p-2 text-white uppercase font-bold rounded-2xl'
            >
                Agregar Platillo
            </Link>
        </div>

        {/** Aviso no bloqueante: algunos platillos se omitieron. */}
        {aviso && (
            <p
                className="mb-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-3 text-sm"
                role="status"
            >
                {aviso}
            </p>
        )}

        {/**
         * Renderizado condicional:
         *  - Mientras carga: spinner.
         *  - Si no hay productos: mensaje informativo.
         *  - Si hay productos: grilla responsiva.
         *
         * Grilla: 1 columna en móvil, 2 en tablet (md), 3 en escritorio (xl).
         */}
        {cargando ? (
            <Spinner texto="Cargando menú..." />
        ) : error ? (
            <p className="text-red-600 text-center">{error}</p>
        ) : productos.length === 0 ? (
            <p className="text-gray-600 text-center">No hay platillos aún.</p>
        ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {productos.map(producto => (
                    <Platillo
                        key={producto.id}
                        platillo={producto}
                    />
                ))}
            </div>
        )}
    </>
    );
}

export default Menu;
