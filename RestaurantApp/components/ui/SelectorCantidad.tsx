import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';

import { CANTIDAD_MINIMA, CANTIDAD_MAXIMA } from '../../utils/pedido';

interface SelectorCantidadProps {
    cantidad: number
    onCambiar: (cantidad: number) => void
    compacto?: boolean
}

/**
 * Selector de cantidad con botones - y +.
 *
 * Se usa en dos lugares:
 * - FormularioPlatillo, al agregar un platillo al pedido.
 * - ResumenPedido, al editar la cantidad de un artículo ya agregado.
 *
 * Los límites y el estilo viven acá para que ambas pantallas se comporten igual.
 *
 * Props:
 * - cantidad: número actual (se muestra y se valida contra los límites)
 * - onCambiar: recibe la nueva cantidad; solo se llama si está dentro de rango
 * - compacto: versión reducida para la tarjeta del resumen
 */
const SelectorCantidad = ({ cantidad, onCambiar, compacto = false }: SelectorCantidadProps) => {

    const puedeBajar = cantidad > CANTIDAD_MINIMA;
    const puedeSubir = cantidad < CANTIDAD_MAXIMA;

    const decrementar = () => {
        if (puedeBajar) onCambiar(cantidad - 1);
    }

    const incrementar = () => {
        if (puedeSubir) onCambiar(cantidad + 1);
    }

    return (
        <View style={[styles.grid, compacto && styles.gridCompacto]}>
            <Pressable
                style={[
                    styles.botonCantidad,
                    compacto && styles.botonCompacto,
                    !puedeBajar && styles.botonDeshabilitado
                ]}
                android_ripple={{ color: '#333' }}
                disabled={!puedeBajar}
                accessibilityRole="button"
                accessibilityLabel="Quitar una unidad"
                onPress={decrementar}
            >
                <Text style={[styles.icono, compacto && styles.iconoCompacto]}>-</Text>
            </Pressable>

            {/* La cantidad se cambia solo con los botones, así que se muestra
                como texto: un TextInput deshabilitado renderizaba el número
                más chico y fino, y costaba leerlo en el resumen. */}
            <View
                style={[styles.valor, compacto && styles.valorCompacto]}
                accessible
                accessibilityLabel={`Cantidad: ${cantidad}`}
            >
                <Text style={[styles.valorTexto, compacto && styles.valorTextoCompacto]}>
                    {cantidad}
                </Text>
            </View>

            <Pressable
                style={[
                    styles.botonCantidad,
                    compacto && styles.botonCompacto,
                    !puedeSubir && styles.botonDeshabilitado
                ]}
                android_ripple={{ color: '#333' }}
                disabled={!puedeSubir}
                accessibilityRole="button"
                accessibilityLabel="Agregar una unidad"
                onPress={incrementar}
            >
                <Text style={[styles.icono, compacto && styles.iconoCompacto]}>+</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    grid: {
        flexDirection: 'row',
        alignItems: 'stretch',
        gap: 10,
        marginVertical: 20,
    },
    gridCompacto: {
        gap: 6,
        marginVertical: 0,
    },
    botonCantidad: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
        borderRadius: 8,
    },
    botonCompacto: {
        flex: 0,
        width: 34,
        height: 34,
        borderRadius: 6,
    },
    botonDeshabilitado: {
        opacity: 0.4,
    },
    icono: {
        fontSize: 40,
        color: '#FFF',
        fontWeight: '600',
    },
    iconoCompacto: {
        fontSize: 20,
    },
    valor: {
        flex: 1,
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 4,
        backgroundColor: '#FFF',
    },
    valorCompacto: {
        flex: 0,
        width: 48,
        height: 34,
    },
    valorTexto: {
        fontSize: 30,
        fontWeight: '700',
        color: '#000',
        includeFontPadding: false,
    },
    valorTextoCompacto: {
        fontSize: 20,
    },
});

export default SelectorCantidad;
