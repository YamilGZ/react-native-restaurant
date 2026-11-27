const MAX_LADO = 800
const CALIDAD_JPEG = 0.7

/**
 * Comprime una imagen en el navegador para poder guardarla como base64.
 *
 * Pasos:
 * 1. Lee el archivo con FileReader.
 * 2. Carga el resultado en un elemento Image para conocer sus dimensiones.
 * 3. Calcula una escala que reduzca el lado mayor a 800px (sin ampliar imágenes chicas).
 * 4. Dibuja la imagen en un canvas con fondo blanco.
 * 5. Exporta el canvas como data URL JPEG con calidad 0.7.
 *
 * @param archivo - Archivo de imagen seleccionado por el usuario.
 * @returns Promise<string> con el data URL base64 de la imagen comprimida.
 */
export const comprimirImagen = (archivo: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const lector = new FileReader()

        // Rechaza si no se puede leer el archivo.
        lector.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado'))

        lector.onload = () => {
            const imagen = new Image()

            // Rechaza si el archivo no es una imagen válida.
            imagen.onerror = () => reject(new Error('El archivo no es una imagen válida'))

            imagen.onload = () => {
                const ladoMayor = Math.max(imagen.width, imagen.height)

                if (ladoMayor === 0) {
                    reject(new Error('La imagen no tiene dimensiones válidas'))
                    return
                }

                // Solo reduce, nunca amplía una imagen más chica de 800px.
                const escala = Math.min(1, MAX_LADO / ladoMayor)

                const canvas = document.createElement('canvas')
                canvas.width = Math.round(imagen.width * escala)
                canvas.height = Math.round(imagen.height * escala)

                const ctx = canvas.getContext('2d')

                if (!ctx) {
                    reject(new Error('No se pudo procesar la imagen'))
                    return
                }

                // Fondo blanco: los PNG con transparencia se verían negros al pasar a JPEG.
                ctx.fillStyle = '#ffffff'
                ctx.fillRect(0, 0, canvas.width, canvas.height)
                ctx.drawImage(imagen, 0, 0, canvas.width, canvas.height)

                // Exporta a JPEG con la calidad definida.
                resolve(canvas.toDataURL('image/jpeg', CALIDAD_JPEG))
            }

            imagen.src = lector.result as string
        }

        // Inicia la lectura del archivo como data URL.
        lector.readAsDataURL(archivo)
    })
}
