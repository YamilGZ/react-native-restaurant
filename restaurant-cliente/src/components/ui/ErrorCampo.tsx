import type { ReactNode } from 'react'

type ErrorCampoProps = {
    children: ReactNode
}

const ErrorCampo = ({ children }: ErrorCampoProps) => {
    return (
        <div className=" bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-3" role="alert">
            <p className="font-bold">Hubo un error:</p>
            <p>{children}</p>
        </div>
    )
}

export default ErrorCampo
