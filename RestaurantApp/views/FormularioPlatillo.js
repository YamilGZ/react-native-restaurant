import React, { useContext, useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Text } from 'react-native-paper';

import globalStyles from '../styles/global';
import PedidoContext from '../context/pedidos/pedidosContext';
import SelectorCantidad from '../components/ui/SelectorCantidad';
import { calcularTotalLinea, crearLineaId } from '../utils/pedido';

const FormularioPlatillo = () => {

    // Context de pedido
    const { platillo, guardarPedido } = useContext(PedidoContext);

    // Hook para redireccionar
    const navigation = useNavigation();

    // State local de cantidad
    const [ cantidad, guardarCantidad ] = useState(1);
    const [ total, guardarTotal] = useState(0);

    // Recalcula el total cada vez que cambia el precio o la cantidad.
    // Se usa platillo?.precio porque platillo puede ser null si no se seleccionó nada.
    useEffect(() => {
        guardarTotal(calcularTotalLinea(platillo?.precio ?? 0, cantidad));
    }, [platillo, cantidad]);

    // Sin platillo seleccionado no hay nada que mostrar
    if (!platillo) {
        return null;
    }

    // Confirma si la orden es correcta
    const confirmarOrden = () => {
        Alert.alert(
            '¿Deseas confirmar tu pedido?',
            'Un pedido confirmado ya no se podrá modificar',
            [
                {
                    text: 'Confirmar',
                    onPress: () => {
                        // Almacenar el pedido al pedido principal.
                        // La imagen se conserva aquí porque el resumen la muestra.
                        // lineaId identifica la línea del carrito (dos cafés
                        // pueden ser dos líneas distintas del mismo platillo).
                        const pedido = {
                            ...platillo,
                            cantidad,
                            total,
                            lineaId: crearLineaId()
                        }

                        guardarPedido(pedido);

                        // Navegar hacia el Resumen sin posibilidad de volver atrás
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'ResumenPedido' }],
                        });
                    }, 
                },
                {
                    text: 'Cancelar',
                    style: 'cancel'
                }
            ]
        )
    }

    return (
        <View style={globalStyles.contenedor}>
            <ScrollView style={globalStyles.contenido}>
                <Text style={globalStyles.titulo}>Cantidad</Text>

                {/* Control compartido con el resumen del pedido:
                    límites y estilo definidos en un solo lugar */}
                <SelectorCantidad
                    cantidad={cantidad}
                    onCambiar={guardarCantidad}
                />

                <Text style={globalStyles.cantidad}>Subtotal: $ {total}</Text>
            </ScrollView>

            <View style={styles.footer}>
                <Button
                    mode="contained"
                    style={globalStyles.boton}
                    onPress={ () => confirmarOrden() }
                >
                    <Text style={globalStyles.botonTexto}>Agregar al Pedido</Text>
                </Button>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    footer: {
        padding: 16,
        backgroundColor: '#FFF',
        marginBottom: 40,
    },
});

export default FormularioPlatillo;
