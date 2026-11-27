import { Link, Routes, Route } from "react-router";

import firebase, { FirebaseContext } from "./firebase";

import Ordenes from './components/paginas/Ordenes';
import OrdenesFinalizadas from './components/paginas/OrdenesFinalizadas';
import Menu from './components/paginas/Menu';
import NuevoPlatillo from './components/paginas/NuevoPlatillo';
import Sidebar from './components/ui/sidebar'

/**
 * Página para rutas que no existen.
 *
 * Sin esta ruta, una URL desconocida dejaba el área de contenido vacía.
 */
const NoEncontrado = () => (
  <div className="text-center mt-10">
    <h1 className="text-3xl font-light mb-4">Página no encontrada</h1>

    <p className="text-gray-600 mb-6">
      La dirección que ingresaste no existe.
    </p>

    <Link
      to="/"
      className="bg-blue-800 hover:bg-blue-700 inline-block p-2 text-white uppercase font-bold rounded-2xl"
    >
      Volver a Órdenes
    </Link>
  </div>
)

function App() {

  return (
    <FirebaseContext.Provider
      value={{
        firebase
      }}
    >
      <div className=" md:flex min-h-screen">
        <Sidebar />

        <div className="md:w-3/5 xl:w-4/5 p-6">
          <Routes>
            <Route
              path="/"
              element={<Ordenes />}
            />
            <Route
              path="/ordenes-finalizadas"
              element={<OrdenesFinalizadas />}
            />
            <Route
              path="/menu"
              element={<Menu />}
            />
            <Route
              path="/nuevo-platillo"
              element={<NuevoPlatillo />}
            />
            <Route
              path="*"
              element={<NoEncontrado />}
            />
          </Routes>
        </div>
      </div>
    </FirebaseContext.Provider>

  )
}

export default App
