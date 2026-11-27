// Artículos que sí cambian de número cuando encabezan el nombre.
const ARTICULOS: Record<string, string> = {
    el: 'los',
    la: 'las',
    un: 'unos',
    una: 'unas',
}

// Conectores: a partir de ellos ya no se pluraliza, porque lo que sigue es
// un complemento o un nombre propio (pizzas de pepperoni, tacos al pastor).
const CONECTORES = new Set([
    'de', 'del', 'con', 'sin', 'al', 'a', 'en', 'para', 'por', 'y', 'e', 'o', 'u',
])

// Plurales que no siguen las reglas generales.
const IRREGULARES: Record<string, string> = {
    menú: 'menús',
}

// Conserva la mayúscula inicial de la palabra original.
const conMayusculaInicial = (original: string, reemplazo: string): string =>
    /^[A-ZÁÉÍÓÚÑ]/.test(original)
        ? reemplazo.charAt(0).toUpperCase() + reemplazo.slice(1)
        : reemplazo

/**
 * Pluraliza una sola palabra en español siguiendo reglas básicas.
 *
 * - Terminadas en vocal simple: +s (pizza → pizzas).
 * - Terminadas en vocal aguda con tilde: mantiene la tilde (café → cafés).
 * - Terminadas en z: cambia a ces (lápiz → lápices).
 * - Terminadas en s/x ya plural: no cambia (papas → papas).
 * - Otras consonantes: +es (sándwich → sándwiches).
 *
 * @param palabra - Palabra en singular.
 * @returns Palabra pluralizada.
 */
export const pluralizarPalabra = (palabra: string): string => {
    const p = palabra.trim()
    if (!p) return p

    const minuscula = p.toLowerCase()

    const irregular = IRREGULARES[minuscula]
    if (irregular) {
        return conMayusculaInicial(p, irregular)
    }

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
 * Pluraliza un nombre completo, respetando la estructura del español.
 *
 * - Se pluraliza la palabra principal y los adjetivos que la acompañan
 *   (bebida energética → bebidas energéticas).
 * - Al llegar a un conector (de, con, al, para…) deja de pluralizar, porque
 *   lo que sigue es un complemento o un nombre propio
 *   (pizza de pepperoni → pizzas de pepperoni).
 * - Los artículos iniciales cambian de número (el pollo → los pollos).
 *
 * Limitación conocida: un nombre propio que acompañe al principal sin
 * conector también se pluraliza (ensalada César → ensaladas Césares).
 *
 * @param nombre - Nombre compuesto por una o más palabras.
 * @returns Nombre con las palabras correspondientes en plural.
 */
export const pluralizarNombre = (nombre: string): string => {
    const palabras = nombre.trim().split(/\s+/)

    // Indica si las palabras siguientes todavía deben pluralizarse.
    let pluralizando = true

    return palabras
        .map((palabra, i) => {
            const minuscula = palabra.toLowerCase()

            // Artículo al inicio: cambia de número y la palabra siguiente sigue.
            if (i === 0 && ARTICULOS[minuscula]) {
                return conMayusculaInicial(palabra, ARTICULOS[minuscula])
            }

            // Después de un conector el resto del nombre queda igual.
            if (i > 0 && CONECTORES.has(minuscula)) {
                pluralizando = false
            }

            return pluralizando ? pluralizarPalabra(palabra) : palabra
        })
        .join(' ')
}
