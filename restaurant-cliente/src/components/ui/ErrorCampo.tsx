import type { ReactNode } from 'react'

// Props del componente: recibe el texto del error como children.
type ErrorCampoProps = {
    children: ReactNode
}

/**
 * Componente ErrorCampo.
 *
 * Muestra un mensaje de error con estilo de alerta roja.
 * Se reutiliza para los errores de validación de Formik y para
 * errores generales de envío (por ejemplo, fallos de Firestore).
 */
const ErrorCampo = ({ children }: ErrorCampoProps) => {
    return (
        <div className=" bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-3" role="alert">
            <p className="font-bold">Hubo un error:</p>
            <p>{children}</p>
        </div>
    )
}

export default ErrorCampo
