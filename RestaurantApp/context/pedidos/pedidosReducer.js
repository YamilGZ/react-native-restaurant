import { SELECCIONAR_PLATILLO } from '../../types/index';

export default (state, action) => {
    switch (action.type) {
        case SELECCIONAR_PLATILLO:
            return {
                ...state,
                platillo: action.payload
            }

        default:
            return state;
    }
}
