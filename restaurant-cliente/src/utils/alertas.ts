import Swal from 'sweetalert2'

// Colores alineados con el panel: azul de los botones principales y gris del secundario.
const COLOR_CONFIRMAR = '#1e40af'
const COLOR_CANCELAR = '#6b7280'

/**
 * Muestra un diálogo de confirmación con SweetAlert2.
 *
 * Reemplaza a window.confirm: se integra con los estilos del panel, bloquea la
 * página mientras está abierto y deja el foco en "Cancelar", así un Enter
 * accidental no confirma una acción que no se puede deshacer.
 *
 * @param titulo - Pregunta o acción que se quiere confirmar.
 * @param texto - Consecuencia de aceptar.
 * @param textoConfirmar - Texto del botón de aceptación.
 * @returns true si el usuario confirma, false si cancela.
 */
export const confirmarAccion = async (
    titulo: string,
    texto: string,
    textoConfirmar = 'Aceptar'
): Promise<boolean> => {
    const resultado = await Swal.fire({
        title: titulo,
        text: texto,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: textoConfirmar,
        cancelButtonText: 'Cancelar',
        confirmButtonColor: COLOR_CONFIRMAR,
        cancelButtonColor: COLOR_CANCELAR,
        // Cancelar a la izquierda y Aceptar a la derecha, como en el resto del panel.
        reverseButtons: true,
        focusCancel: true,
    })

    return resultado.isConfirmed
}
