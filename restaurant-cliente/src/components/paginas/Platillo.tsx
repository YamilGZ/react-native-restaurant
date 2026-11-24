import { useRef } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { useFirebase } from '../../firebase';

// Tipado del objeto que recibe el componente desde el padre (Menu.tsx).
type PlatilloProps = {
    platillo: {
        id: string
        nombre: string
        imagen: string
        existencia: boolean
        categoria: string
        precio: number
        descripcion: string
    }
}

/**
 * Componente Platillo.
 *
 * Muestra una tarjeta individual con la información del platillo y un selector
 * para cambiar su disponibilidad en Firestore en tiempo real.
 */
const Platillo = ({ platillo }: PlatilloProps) => {

    // Desestructura los datos del platillo para usar de forma más legible.
    const { id, nombre, imagen, existencia, categoria, precio, descripcion } = platillo;

    // Referencia al select de existencia para leer el valor seleccionado directamente.
    const existenciaRef = useRef<HTMLSelectElement>(null);

    // Acceso a Firestore a través del contexto de Firebase.
    const { firebase } = useFirebase();

    /**
     * Actualiza la disponibilidad del platillo en Firestore.
     *
     * Lee el valor actual del <select> a través de la ref, lo convierte a booleano
     * y ejecuta updateDoc sobre el documento identificado por el id del platillo.
     */
    const actualizarDisponibilidad = async () => {
        const nuevoValor = existenciaRef.current?.value === 'true';

        try {
            await updateDoc(doc(firebase.db, 'productos', id), {
                existencia: nuevoValor,
            });
        } catch (error) {
            console.error('Error al actualizar disponibilidad:', error);
        }
    };

    return (
        <div className="w-full px-3 mb-4">
            <div className="p-5 shadow-md bg-white">
                <div className="lg:flex">
                    {/** Columna izquierda: imagen y selector de existencia. */}
                    <div className="lg:w-5/12 xl:w-3/12">
                        <img
                            src={imagen}
                            alt={`Imagen de ${nombre}`}
                            className="w-full h-48 object-cover rounded"
                        />

                        <div className="sm:flex sm:-mx-2 pl-2">
                            <label className="block mt-5 sm:w-2/4">
                                <span className="block text-gray-800 mb-2">Existencia</span>

                                {/**
                                 * El value está controlado por el valor actual de Firestore.
                                 * Cada cambio dispara actualizarDisponibilidad(), que actualiza
                                 * el documento; onSnapshot en Menu.tsx se encarga de refrescar
                                 * automáticamente todas las tarjetas afectadas.
                                 */}
                                <select
                                    className="bg-white shadow appearance-none border rounded w-full py-2 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-200"
                                    value={String(existencia)}
                                    ref={existenciaRef}
                                    onChange={actualizarDisponibilidad}
                                >
                                    <option value="true">Disponible</option>
                                    <option value="false">No Disponible</option>
                                </select>
                            </label>
                        </div>
                    </div>

                    {/** Columna derecha: datos del platillo. */}
                    <div className="lg:w-7/12 xl:w-9/12 pl-5">
                        <p className="font-bold text-2xl text-yellow-600 mb-4">{nombre}</p>

                        <p className="text-gray-600 mb-4">
                            Categoría:{" "}
                            <span className="text-gray-700 font-bold">{categoria.toUpperCase()}</span>
                        </p>

                        <p className="text-gray-600 mb-4">{descripcion}</p>

                        <p className="text-gray-600 mb-4">
                            Precio:{" "}
                            <span className="text-gray-700 font-bold">${precio}</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Platillo;
