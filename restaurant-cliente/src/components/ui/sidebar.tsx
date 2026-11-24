import { NavLink } from 'react-router'

const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-md px-4 py-2 transition-colors ${
        isActive
            ? 'bg-yellow-500 font-semibold text-gray-900'
            : 'text-gray-300 hover:bg-yellow-300 hover:text-gray-900'
    }`

const Sidebar = () => {
    return (
        <div className="md:w-2/5 xl:w-1/5 bg-gray-800">
            <div className="p-6">
                <p className=" uppercase text-white text-2xl tracking-wide text-center font-bold">
                    Restaurant-App
                </p>

                <p className=" mt-3 text-gray-400 text-sm">
                    Administra tu restaurante en las siguientes opciones:
                </p>

                <nav className="mt-5 space-y-2">
                    <NavLink end to="/" className={linkClass}>
                        Ordenes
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
