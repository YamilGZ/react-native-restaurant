const MAX_LADO = 800
const CALIDAD_JPEG = 0.7

/**
 * Redimensiona y comprime una imagen en el navegador.
 * Devuelve un data URL en base64 listo para guardar en Firestore.
 */
export const comprimirImagen = (archivo: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const lector = new FileReader()

        lector.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado'))

        lector.onload = () => {
            const imagen = new Image()

            imagen.onerror = () => reject(new Error('El archivo no es una imagen válida'))

            imagen.onload = () => {
                const ladoMayor = Math.max(imagen.width, imagen.height)

                if (ladoMayor === 0) {
                    reject(new Error('La imagen no tiene dimensiones válidas'))
                    return
                }

                // Solo reduce, nunca amplía
                const escala = Math.min(1, MAX_LADO / ladoMayor)

                const canvas = document.createElement('canvas')
                canvas.width = Math.round(imagen.width * escala)
                canvas.height = Math.round(imagen.height * escala)

                const ctx = canvas.getContext('2d')

                if (!ctx) {
                    reject(new Error('No se pudo procesar la imagen'))
                    return
                }

                // Fondo blanco: los PNG con transparencia se verían negros al pasar a JPEG
                ctx.fillStyle = '#ffffff'
                ctx.fillRect(0, 0, canvas.width, canvas.height)
                ctx.drawImage(imagen, 0, 0, canvas.width, canvas.height)

                resolve(canvas.toDataURL('image/jpeg', CALIDAD_JPEG))
            }

            imagen.src = lector.result as string
        }

        lector.readAsDataURL(archivo)
    })
}
