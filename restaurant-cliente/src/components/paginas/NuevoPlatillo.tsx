import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from 'yup';
import { addDoc, collection } from 'firebase/firestore';
import ErrorCampo from '../ui/ErrorCampo';
import { useFirebase } from "../../firebase";
import { useNavigate } from "react-router";
import { comprimirImagen } from "../../utils/comprimirImagen";

// Tipado de los valores del formulario de nuevo platillo.
type FormValues = {
    nombre: string
    precio: number | ''
    categoria: string
    imagen: File | ''
    descripcion: string
}

/**
 * Componente NuevoPlatillo.
 *
 * Renderiza un formulario para dar de alta un platillo en el menú.
 * Valida los campos con Formik + Yup, comprime la imagen a base64
 * y guarda el documento en la colección 'productos' de Firestore.
 */
const NuevoPlatillo = () => {

    // Acceso a Firestore a través del contexto de Firebase.
    const { firebase } = useFirebase();

    // Hook de react-router para redirigir tras guardar.
    const navigate = useNavigate();

    // Estado para mostrar errores de envío que no vienen de la validación (p. ej. Firestore).
    const [errorEnvio, setErrorEnvio] = useState<string | null>(null);

    /**
     * Configuración de Formik.
     *
     * - initialValues: valores iniciales de cada campo.
     * - validationSchema: reglas de validación con mensajes de error.
     * - onSubmit: se ejecuta cuando el formulario es válido; comprime la imagen,
     *   arma el objeto y lo guarda en Firestore.
     */
    const formik = useFormik<FormValues>({
        initialValues: {
            nombre: '',
            precio: '',
            categoria: '',
            imagen: '',
            descripcion: '',
        },
        validationSchema: Yup.object({
            // trim() evita que un nombre de solo espacios pase el mínimo.
            // required() va antes de min() para que un campo vacío muestre
            // "es obligatorio" en lugar del mensaje del mínimo.
            nombre: Yup.string()
                .trim()
                .required('El Nombre del Platillo es obligatorio')
                .min(3, 'Los Platillos deben tener al menos 3 caracteres'),
            // Formik guarda un número (o '' si el campo está vacío) porque el
            // input es type="number". Con Yup.number() el '' se convierte en
            // NaN y se mostraba el mensaje de tipo en vez del de obligatorio,
            // así que se valida con tests explícitos sobre el valor real.
            precio: Yup.mixed<number | ''>()
                .test(
                    'obligatorio',
                    'El Precio es obligatorio',
                    valor => valor !== '' && valor !== undefined && valor !== null
                )
                .test(
                    'es-numero',
                    'El Precio debe ser un número',
                    valor => typeof valor === 'number' && Number.isFinite(valor)
                )
                .test(
                    'minimo',
                    'El Precio debe ser mayor o igual a 1',
                    valor => typeof valor === 'number' && valor >= 1
                ),
            categoria: Yup.string()
                .required('La Categoría es obligatoria'),
            imagen: Yup.mixed()
                .required('La imagen del Platillo es obligatoria'),
            descripcion: Yup.string()
                .trim()
                .required('La Descripción es obligatoria')
                .min(10, 'La Descripción debe ser mas larga'),
        }),
        onSubmit: async ({ imagen, ...resto }) => {
            setErrorEnvio(null)

            try {
                // Si hay archivo, lo comprime a data URL JPEG; si no, devuelve string vacío.
                const imagenBase64 = imagen instanceof File
                    ? await comprimirImagen(imagen)
                    : ''

                // Firestore limita cada documento a 1 MiB; dejamos margen con 900 KB.
                if (imagenBase64.length > 900_000) {
                    throw new Error('La imagen sigue siendo demasiado grande después de comprimir. Probá con otra.')
                }

                // Crea el documento en Firestore con los datos del formulario.
                await addDoc(collection(firebase.db, 'productos'), {
                    ...resto,
                    // Se guardan sin espacios sobrantes.
                    nombre: resto.nombre.trim(),
                    descripcion: resto.descripcion.trim(),
                    imagen: imagenBase64,
                    existencia: true,
                })

                // Redirecciona al menú una vez guardado.
                navigate('/menu');
            } catch (error) {
                setErrorEnvio(
                    error instanceof Error ? error.message : 'No se pudo guardar el platillo'
                )
            }
        }
    });

    return (
    <>
        <h1 className=" text-3xl font-light mb-4">Agregar Platillo</h1>

        <div className=" flex justify-center mt-10">
            <div className=" w-full max-w-3xl">
                {/** Formulario controlado por Formik. */}
                <form
                    onSubmit={formik.handleSubmit}
                    action=""
                >
                    {/** Campo: Nombre. */}
                    <div className="mb-4">
                        <label htmlFor="nombre" className="block text-gray-700 text-sm font-bold mb-2">Nombre</label>
                        <input
                            className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            type="text"
                            id="nombre"
                            name="nombre"
                            placeholder="Nombre platillo"
                            value={formik.values.nombre}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                        />
                    </div>

                    { formik.touched.nombre && formik.errors.nombre ? (
                        <ErrorCampo>{formik.errors.nombre}</ErrorCampo>
                    ) : null }

                    {/**
                     * Campo: Precio.
                     * step="any" desactiva la validación nativa del paso: con 0.01
                     * el navegador frenaba valores como 20.555 con su propio
                     * mensaje, y sin step volvía al paso 1 y rompía los decimales.
                     */}
                    <div className="mb-4">
                        <label htmlFor="precio" className="block text-gray-700 text-sm font-bold mb-2">Precio</label>
                        <input
                            className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            type="number"
                            id="precio"
                            name="precio"
                            placeholder="$20"
                            step='any'
                            value={formik.values.precio}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                        />
                    </div>

                    { formik.touched.precio && formik.errors.precio ? (
                        <ErrorCampo>{formik.errors.precio}</ErrorCampo>
                    ) : null }

                    {/** Campo: Categoría. */}
                    <div className="mb-4">
                        <label htmlFor="categoria" className="block text-gray-700 text-sm font-bold mb-2">Categoría</label>
                        <select
                            className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            id="categoria"
                            name="categoria"
                            value={formik.values.categoria}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                        >
                            <option value="">-- Seleccione --</option>
                            <option value="desayuno">Desayuno</option>
                            <option value="comida">Comida</option>
                            <option value="cena">Cena</option>
                            <option value="bebida">Bebidas</option>
                            <option value="postre">Postres</option>
                            <option value="ensalada">Ensaladas</option>
                        </select>
                    </div>

                    { formik.touched.categoria && formik.errors.categoria ? (
                        <ErrorCampo>{formik.errors.categoria}</ErrorCampo>
                    ) : null }

                    {/** Campo: Imagen. Se maneja aparte porque es un File. */}
                    <div className="mb-4">
                        <label htmlFor="imagen" className="block text-gray-700 text-sm font-bold mb-2">Imagen</label>
                        <input
                            className="block w-full cursor-pointer rounded-lg border border-dashed border-gray-300 bg-gray-50 p-2 text-sm text-gray-600 transition file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            type="file"
                            id="imagen"
                            name="imagen"
                            accept="image/jpeg,image/png"
                            onChange={(e) => formik.setFieldValue('imagen', e.target.files?.[0] ?? '')}
                            onBlur={formik.handleBlur}
                        />
                    </div>

                    { formik.touched.imagen && formik.errors.imagen ? (
                        <ErrorCampo>{formik.errors.imagen}</ErrorCampo>
                    ) : null }

                    {/** Campo: Descripción. */}
                    <div className="mb-4">
                        <label htmlFor="descripcion" className="block text-gray-700 text-sm font-bold mb-2">Descripción</label>
                        <textarea
                            className=" h-40 w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            id="descripcion"
                            name="descripcion"
                            placeholder="Descripción del Platillo"
                            value={formik.values.descripcion}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                        ></textarea>
                    </div>

                    { formik.touched.descripcion && formik.errors.descripcion ? (
                        <ErrorCampo>{formik.errors.descripcion}</ErrorCampo>
                    ) : null }

                    {/** Error general del envío (por ejemplo, fallo de Firestore). */}
                    { errorEnvio ? <ErrorCampo>{errorEnvio}</ErrorCampo> : null }

                    {/** Botón de envío. Se deshabilita mientras Formik está enviando. */}
                    <input
                        className=" bg-gray-800 hover:bg-gray-900 w-full mt-5 p-2 text-white uppercase font-bold rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed"
                        type="submit"
                        value={formik.isSubmitting ? 'Guardando...' : 'Agregar Platillo'}
                        disabled={formik.isSubmitting}
                    />
                </form>
            </div>
        </div>
    </>
    );
}

export default NuevoPlatillo;
