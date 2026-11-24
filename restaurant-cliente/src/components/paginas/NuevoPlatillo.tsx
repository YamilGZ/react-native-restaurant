

const NuevoPlatillo = () => {
    return ( 
    <>
        <h1 className=" text-3xl font-light mb-4">Agregar Platillo</h1>

        <div className=" flex justify-center mt-10">
            <div className=" w-full max-w-3xl">
                <form action="">
                    <div className="mb-4">
                        <label htmlFor="nombre" className="block text-gray-700 text-sm font-bold mb-2">Nombre</label>
                        <input 
                            className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            type="text"
                            id="nombre"
                            name="nombre"
                            placeholder="Nombre platillo"
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="precio" className="block text-gray-700 text-sm font-bold mb-2">Precio</label>
                        <input 
                            className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            type="number"
                            id="precio"
                            name="precio"
                            placeholder="$20"
                            min='0'
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="categoria" className="block text-gray-700 text-sm font-bold mb-2">Categoria</label>
                        <select
                            className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            id="categoria"
                            name="categoria"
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
                    <div className="mb-4">
                        <label htmlFor="imagen" className="block text-gray-700 text-sm font-bold mb-2">Imagen</label>
                        <input
                            className="block w-full cursor-pointer rounded-lg border border-dashed border-gray-300 bg-gray-50 p-2 text-sm text-gray-600 transition file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            type="file"
                            id="imagen"
                            name="imagen"
                            accept="image/jpeg,image/png"
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="descripcion" className="block text-gray-700 text-sm font-bold mb-2">Descripción</label>
                        <textarea 
                            className=" h-40 w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 text-gray-700 leading-tight shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            id="descripcion"
                            name="descripcion"
                            placeholder="Descripción del Platillo"
                        ></textarea>
                    </div>

                    <input 
                        className=" bg-gray-800 hover:bg-gray-900 w-full mt-5 p-2 text-white uppercase font-bold rounded-2xl"
                        type="submit" 
                        value='Agregar Platillo'
                    />
                </form>
            </div>
        </div>
    </>
    );
}

export default NuevoPlatillo;