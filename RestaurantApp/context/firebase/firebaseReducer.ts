import { OBTENER_PRODUCTOS_EXITO } from '../../types'
import type { AccionFirebase, EstadoFirebase } from '../../types'

export default (state: EstadoFirebase, action: AccionFirebase): EstadoFirebase => {
    switch (action.type) {
        case OBTENER_PRODUCTOS_EXITO:
            return {
                ...state,
                menu: action.payload
            }

        default:
            return state;
    }
}
