import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { useFirebase } from '../../firebase';
import type { Producto } from '../../utils/productos';

// Tipado del objeto que recibe el componente desde el padre (Menu.tsx).
type PlatilloProps = {
    platillo: Producto
}

/**
 * Componente Platillo.
 *
 * Muestra una tarjeta vertical con la imagen del platillo arriba,
 * los datos debajo y un selector para cambiar su disponibilidad en Firestore.
 */
const Platillo = ({ platillo }: PlatilloProps) => {

    // Desestructura los datos del platillo para usar de forma más legible.
    const { id, nombre, imagen, existencia, categoria, precio, descripcion } = platillo;

    // Error de escritura visible en la tarjeta (antes solo quedaba en consola).
    const [error, guardarError] = useState<string | null>(null);

    // Acceso a Firestore a través del contexto de Firebase.
    const { firebase } = useFirebase();

    /**
     * Actualiza la disponibilidad del platillo en Firestore.
     *
     * El <select> está controlado por el valor que llega de Firestore, así que
     * no hace falta copiarlo a un estado local: el snapshot de Menu.tsx
     * actualiza la tarjeta apenas se escribe. Si la escritura falla, el valor
     * no cambia y el selector vuelve solo al anterior al mostrar el error.
     */
    const actualizarDisponibilidad = async (evento: ChangeEvent<HTMLSelectElement>) => {
        const nuevoValor = evento.target.value === 'true';

        try {
            await updateDoc(doc(firebase.db, 'productos', id), {
                existencia: nuevoValor,
            });

            // Solo limpia el aviso si había uno, para no forzar un render
            // entre el cambio y la confirmación de Firestore.
            if (error) guardarError(null);
        } catch (err) {
            console.error('Error al actualizar disponibilidad:', err);
            guardarError('No se pudo cambiar la disponibilidad. Verificá tu conexión o las reglas de Firestore.');
        }
    };

    return (
        <div className="flex flex-col bg-white rounded-lg shadow overflow-hidden border border-gray-200">
            {/** Imagen del platillo: misma altura para todas las tarjetas. */}
            {imagen ? (
                <img
                    src={imagen}
                    alt={`Imagen de ${nombre}`}
                    className="w-full h-48 object-cover"
                    loading="lazy"
                />
            ) : (
                <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-500 text-sm">
                    Sin imagen
                </div>
            )}

            {/** Datos del platillo. */}
            <div className="p-4 flex flex-col flex-1">
                <h2 className="font-bold text-xl text-yellow-600 mb-2">{nombre}</h2>

                <p className="text-sm text-gray-500 uppercase mb-2">{categoria.toUpperCase()}</p>

                <p className="text-gray-600 text-sm mb-3 flex-1">{descripcion}</p>

                <p className="text-gray-800 font-bold text-lg mb-4">${precio}</p>

                {/** Selector de existencia. */}
                <label className="block">
                    <span className="block text-gray-700 text-sm font-bold mb-1">Existencia</span>

                    {/**
                     * El value está controlado por el valor actual de Firestore.
                     * Cada cambio dispara actualizarDisponibilidad(), que actualiza
                     * el documento; onSnapshot en Menu.tsx se encarga de refrescar
                     * automáticamente todas las tarjetas afectadas.
                     */}
                    <select
                        className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-200"
                        value={String(existencia)}
                        onChange={actualizarDisponibilidad}
                    >
                        <option value="true">Disponible</option>
                        <option value="false">No Disponible</option>
                    </select>
                </label>

                {error && (
                    <p className="mt-1 text-sm text-red-700" role="alert">
                        {error}
                    </p>
                )}
            </div>
        </div>
    );
};

export default Platillo;
