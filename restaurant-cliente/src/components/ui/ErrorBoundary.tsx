import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

type ErrorBoundaryProps = {
    children: ReactNode
}

type ErrorBoundaryState = {
    error: Error | null
}

/**
 * ErrorBoundary.
 *
 * Captura los errores que ocurren al renderizar un componente. Sin esto,
 * un error en el render desmonta todo el árbol de React y la página queda
 * en blanco, sin ninguna pista para quien la está usando.
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {

    state: ErrorBoundaryState = {
        error: null,
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { error }
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('Error no controlado en la interfaz:', error, info)
    }

    render() {
        if (this.state.error) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
                    <div className="bg-white border-l-4 border-red-500 shadow-md rounded p-6 max-w-lg" role="alert">
                        <h1 className="text-xl font-bold text-red-700 mb-2">
                            Algo salió mal
                        </h1>

                        <p className="text-gray-700 mb-4">
                            La aplicación encontró un error inesperado. Recargá la página para continuar.
                        </p>

                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="bg-gray-800 hover:bg-gray-900 px-4 py-2 text-white uppercase font-bold rounded cursor-pointer"
                        >
                            Recargar
                        </button>
                    </div>
                </div>
            )
        }

        return this.props.children
    }
}

export default ErrorBoundary
