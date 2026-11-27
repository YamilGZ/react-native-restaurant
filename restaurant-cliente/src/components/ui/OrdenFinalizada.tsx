import { pluralizarNombre } from "../../utils/pluralizar";
import { aMilisegundos } from "../../utils/ordenes";
import type { OrdenData } from "../../utils/ordenes";

// Tipado del objeto orden recibido como prop.
type OrdenFinalizadaProps = {
    orden: OrdenData
}

/**
 * Formatea una fecha como "dd/mm/aa, hh:mm" en horario local y 24 horas.
 *
 * Se arma a mano para no depender de la configuración regional del navegador:
 * con toLocaleString('es-AR') la hora salía en formato de 12 horas
 * ("12:31 p. m.").
 *
 * Devuelve null si el valor no es una fecha reconocible.
 */
const formatearFecha = (fecha: OrdenData['completadoEn']): string | null => {
    const milisegundos = aMilisegundos(fecha)

    if (milisegundos === undefined) {
        return null
    }

    const momento = new Date(milisegundos)
    const dosDigitos = (numero: number) => String(numero).padStart(2, '0')

    const dia = dosDigitos(momento.getDate())
    const mes = dosDigitos(momento.getMonth() + 1)
    const anio = String(momento.getFullYear()).slice(-2)

    const horas = dosDigitos(momento.getHours())
    const minutos = dosDigitos(momento.getMinutes())

    return `${dia}/${mes}/${anio}, ${horas}:${minutos}`
}

/**
 * Componente OrdenFinalizada.
 *
 * Tarjeta de solo lectura para el historial: muestra qué se pidió, cuánto
 * costó, el tiempo de entrega y cuándo se terminó la orden.
 */
const OrdenFinalizada = ({ orden }: OrdenFinalizadaProps) => {

    // Las órdenes finalizadas antes de guardar 'completadoEn' muestran la creación.
    const fechaFinalizacion = formatearFecha(orden.completadoEn)
    const fechaMostrada = fechaFinalizacion ?? formatearFecha(orden.creado)
    const etiquetaFecha = fechaFinalizacion ? 'Finalizada' : 'Creada'

    return (
        <div className="sm:w-1/2 lg:w-1/3 px-2 mb-4">
            <div className="p-5 shadow-md rounded-lg border-4 border-green-400 bg-gray-200">
                {/** Encabezado: ID de la orden. */}
                <h2 className="text-yellow-600 text-lg font-bold mb-2 wrap-break-word">
                    {orden.id}
                </h2>

                {/** Fecha de finalización (o de creación en órdenes viejas). */}
                {fechaMostrada && (
                    <p className="text-sm text-gray-600 mb-3">
                        {etiquetaFecha} el {fechaMostrada}
                    </p>
                )}

                {/** Listado de platillos con separación entre cada uno. */}
                <ul className="space-y-2 mb-4">
                    {orden.orden.map((platillo, index) => {
                        // Si la cantidad es mayor a 1, pluraliza el nombre en español.
                        const nombreMostrado = platillo.cantidad > 1
                            ? pluralizarNombre(platillo.nombre)
                            : platillo.nombre

                        return (
                            <li key={index} className="text-gray-600">
                                <span className="font-bold text-gray-800">{platillo.cantidad}</span>{" "}
                                {nombreMostrado}
                            </li>
                        )
                    })}
                </ul>

                {/** Total de la orden. */}
                <p className="text-gray-700 font-bold text-lg mb-2">
                    Total a Pagar: ${orden.total}
                </p>

                {/** Tiempo de entrega que se había definido. */}
                {orden.tiempoentrega > 0 && (
                    <p className="text-gray-700">
                        Tiempo de Entrega:
                        <span className="font-bold"> {orden.tiempoentrega} Minutos</span>
                    </p>
                )}
            </div>
        </div>
    );
};

export default OrdenFinalizada;
