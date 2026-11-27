import { NavLink } from 'react-router'

/**
 * Genera las clases de Tailwind para un enlace del sidebar.
 *
 * Recibe { isActive } y devuelve un string con los estilos correspondientes.
 * Cuando la ruta está activa, el fondo es amarillo; cuando no, el texto es gris claro
 * y cambia al pasar el mouse.
 */
const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-md px-4 py-2 transition-colors ${
        isActive
            ? 'bg-yellow-500 font-semibold text-gray-900'
            : 'text-gray-300 hover:bg-yellow-300 hover:text-gray-900'
    }`

/**
 * Componente Sidebar.
 *
 * Muestra la barra lateral de navegación con el logo de la app
 * y enlaces a las secciones principales: Órdenes y Menú.
 * Resalta la ruta activa usando NavLink.
 */
const Sidebar = () => {
    return (
        <div className="md:w-2/5 xl:w-1/5 bg-gray-800">
            <div className="p-6">
                {/** Título de la aplicación. */}
                <p className=" uppercase text-white text-2xl tracking-wide text-center font-bold">
                    Restaurant-App
                </p>

                {/** Descripción debajo del título. */}
                <p className=" mt-3 text-gray-400 text-sm">
                    Administra tu restaurante en las siguientes opciones:
                </p>

                {/** Menú de navegación. */}
                <nav className="mt-5 space-y-2">
                    {/**
                     * El atributo 'end' hace que el enlace a '/' no se quede activo
                     * en rutas como '/menu' o '/nuevo-platillo'.
                     */}
                    <NavLink end to="/" className={linkClass}>
                        Órdenes
                    </NavLink>

                    <NavLink to="/ordenes-finalizadas" className={linkClass}>
                        Finalizadas
                    </NavLink>

                    <NavLink to="/menu" className={linkClass}>
                        Menú
                    </NavLink>
                </nav>
            </div>
        </div>
    )
}

export default Sidebar
