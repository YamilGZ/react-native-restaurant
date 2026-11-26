import React, { useContext, useState, useEffect } from 'react';
import { View, TextInput, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Text } from 'react-native-paper';

import globalStyles from '../styles/global';
import PedidoContext from '../context/pedidos/pedidosContext';

const FormularioPlatillo = () => {

    // Context de pedido
    const { platillo, guardarPedido } = useContext(PedidoContext);
    const { precio } = platillo;

    // Hook para redireccionar
    const navigation = useNavigation();

    // State local de cantidad
    const [ cantidad, guardarCantidad ] = useState(1);
    const [ total, guardarTotal] = useState(0);

    // En cuanto el componente carga, calcular la cantidad a pagar
    useEffect(() => {
        calcularTotal();
    }, [cantidad]);

    // Calcula el total del platillo por su cantidad
    const calcularTotal = () => {
        const totalPagar = precio * cantidad;
        guardarTotal(totalPagar);
    }

    // Incrementar cantidad
    const incrementarUno = () => {
        const nuevaCantidad = parseInt(cantidad) + 1;
        if (nuevaCantidad <= 10) {
            guardarCantidad(nuevaCantidad.toString());
        }
    }

    // Decrementar cantidad
    const decrementarUno = () => {
        if(cantidad > 1) {
            const nuevaCantidad = parseInt(cantidad) - 1;
            guardarCantidad(nuevaCantidad.toString());
        }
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
                        // Almacenar el pedido al pedido principal
                        const pedido = {
                            ...platillo,
                            cantidad,
                            total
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

                <View style={styles.grid}>
                    <View style={styles.col}>
                        <Pressable
                            style={styles.botonCantidad}
                            android_ripple={{ color: '#333' }}
                            onPress={() => decrementarUno()}
                        >
                            <Text style={styles.icono}>-</Text>
                        </Pressable>
                    </View>

                    <View style={styles.col}>
                        <TextInput
                            style={styles.input}
                            value={cantidad.toString()}
                            keyboardType="numeric"
                            editable={false}
                            pointerEvents="none"
                        />
                    </View>

                    <View style={styles.col}>
                        <Pressable
                            style={styles.botonCantidad}
                            android_ripple={{ color: '#333' }}
                            onPress={() => incrementarUno()}
                        >
                            <Text style={styles.icono}>+</Text>
                        </Pressable>
                    </View>
                </View>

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
    grid: {
        flexDirection: 'row',
        alignItems: 'stretch',
        justifyContent: 'space-between',
        marginVertical: 20,
    },
    col: {
        flex: 1,
        marginHorizontal: 5,
    },
    botonCantidad: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
        borderRadius: 8,
    },
    icono: {
        fontSize: 40,
        color: '#FFF',
        fontWeight: '600',
    },
    input: {
        height: 80,
        textAlign: 'center',
        fontSize: 20,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 4,
        backgroundColor: '#FFF',
    },
    footer: {
        padding: 16,
        backgroundColor: '#FFF',
        marginBottom: 40,
    },
});

export default FormularioPlatillo;
