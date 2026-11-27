import React, { useContext, useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Text } from 'react-native-paper';

import globalStyles from '../styles/global';
import PedidoContext from '../context/pedidos/pedidosContext';
import SelectorCantidad from '../components/ui/SelectorCantidad';
import { calcularTotalLinea, crearLineaId } from '../utils/pedido';
import type { LineaPedido, RootStackParamList } from '../types';

const FormularioPlatillo = () => {

    // Hook para redireccionar
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    // Context de pedido (puede ser null si se monta fuera del Provider)
    const contexto = useContext(PedidoContext);

    // State local de cantidad
    const [ cantidad, guardarCantidad ] = useState(1);
    const [ total, guardarTotal] = useState(0);

    // Precio del platillo seleccionado, seguro aunque no haya platillo
    const precio = contexto?.platillo?.precio ?? 0;

    // Recalcula el total cada vez que cambia el precio o la cantidad.
    useEffect(() => {
        guardarTotal(calcularTotalLinea(precio, cantidad));
    }, [precio, cantidad]);

    // Sin Provider o sin platillo seleccionado no hay nada que mostrar
    if (!contexto || !contexto.platillo) {
        return null;
    }

    const { guardarPedido } = contexto;
    const platillo = contexto.platillo;

    // Confirma si la orden es correcta
    const confirmarOrden = () => {
        Alert.alert(
            '¿Deseas confirmar tu pedido?',
            'Un pedido confirmado ya no se podrá modificar',
            [
                {
                    text: 'Confirmar',
                    onPress: () => {
                        // La imagen se conserva aquí porque el resumen la muestra.
                        // lineaId identifica la línea del carrito (dos cafés
                        // pueden ser dos líneas distintas del mismo platillo).
                        const linea: LineaPedido = {
                            ...platillo,
                            cantidad,
                            total,
                            lineaId: crearLineaId()
                        }

                        guardarPedido(linea);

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
