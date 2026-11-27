/**
 * Pluraliza una sola palabra en español siguiendo reglas básicas.
 *
 * - Terminadas en vocal simple: +s (pizza → pizzas).
 * - Terminadas en vocal aguda con tilde: mantiene la tilde (café → cafés).
 * - Terminadas en z: cambia a ces (lápiz → lápices).
 * - Terminadas en s/x/z ya plural: no cambia (papas → papas).
 * - Otras consonantes: +es (sándwich → sándwiches).
 *
 * @param palabra - Palabra en singular.
 * @returns Palabra pluralizada.
 */
export const pluralizarPalabra = (palabra: string): string => {
    const p = palabra.trim()
    if (!p) return p

    const ultimaMinuscula = p.slice(-1).toLowerCase()

    // Palabras ya en plural o invariables (s, x).
    if (['s', 'x'].includes(ultimaMinuscula)) {
        return p
    }

    // Terminadas en z → ces.
    if (ultimaMinuscula === 'z') {
        return p.replace(/z$/i, 'ces')
    }

    // Terminadas en vocal aguda con tilde: mantiene la tilde y agrega s.
    const vocalesAgudasConTilde: Record<string, string> = {
        'á': 'ás', 'é': 'és', 'í': 'íes', 'ó': 'óes', 'ú': 'úes',
    }
    if (vocalesAgudasConTilde[ultimaMinuscula]) {
        return p.slice(0, -1) + vocalesAgudasConTilde[ultimaMinuscula]
    }

    // Terminadas en vocal simple → +s.
    if (/[aeiou]$/i.test(p)) {
        return `${p}s`
    }

    // Cualquier otra consonante → +es.
    return `${p}es`
}

/**
 * Pluraliza un nombre completo, palabra por palabra.
 *
 * @param nombre - Nombre compuesto por una o más palabras.
 * @returns Nombre con cada palabra pluralizada.
 */
export const pluralizarNombre = (nombre: string): string => {
    return nombre.split(' ').map(pluralizarPalabra).join(' ')
}
