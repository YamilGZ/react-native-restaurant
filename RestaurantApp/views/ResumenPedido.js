import React, { useContext, useEffect, useRef } from 'react';
import { View, Image, ScrollView, StyleSheet, Pressable, Alert, BackHandler } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Text } from 'react-native-paper';
import { collection, addDoc } from 'firebase/firestore';

import globalStyles from '../styles/global';
import PedidoContext from '../context/pedidos/pedidosContext';
import firebase from '../firebase';

const ResumenPedido = () => {

    // Context de pedido
    const { pedido, total, mostrarResumen, eliminarProducto, pedidoRealizado } = useContext(PedidoContext);

    // Hook para redireccionar
    const navigation = useNavigation();

    // Evita enviar la orden dos veces si se presiona Confirmar repetidamente
    const enviandoRef = useRef(false);

    useEffect(() => {
        calcularTotal();
    }, [pedido]);

    // Bloquear el botón de retroceso físico de Android
    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            return true;
        });

        return () => backHandler.remove();
    }, []);

    const calcularTotal = () => {
        let nuevoTotal = 0;
        nuevoTotal = pedido.reduce( (nuevoTotal, articulo) => nuevoTotal + articulo.total, 0);

        mostrarResumen(nuevoTotal)

    }

    // redirecciona a Progreso pedido
    const progresoPedido = () => {
        // No permitir ordenar un pedido vacío o con total 0
        if (pedido.length === 0 || Number(total) <= 0) {
            Alert.alert(
                'Pedido vacío',
                'Agrega al menos un platillo antes de ordenar.'
            );
            return;
        }

        Alert.alert(
            'Revisa tu pedido',
            'Una vez que realizas tu pedido, no podrás cambiarlo',
            [
                {
                    text: 'Confirmar',
                    onPress: async () => {
                        // Evitar doble envío
                        if (enviandoRef.current) return;
                        enviandoRef.current = true;

                        // crear un objeto
                        const pedidoObj = {
                            tiempoentrega: 0,
                            completado: false,
                            total: Number(total),
                            orden: pedido, // array
                            creado: Date.now()
                        }

                        try {
                            const pedido = await addDoc(collection(firebase.db, 'ordenes'), pedidoObj);
                            pedidoRealizado(pedido.id);

                            // redireccionar a progreso sin posibilidad de volver atrás
                            navigation.reset({
                                index: 0,
                                routes: [{ name: 'ProgresoPedido' }],
                            });
                        } catch (error) {
                            console.log(error);
                            enviandoRef.current = false;
                        }
                    }
                },
                { text: 'Cancelar', style: 'cancel'}
            ]
        )
    }

    // Elimina un producto del arreglo de pedido
    const confirmarEliminacion = id => {
        Alert.alert(
            '¿Deseas eliminar este artículo?',
            'Una vez eliminado no se puede recuperar',
            [
                {
                    text: 'Confirmar',
                    onPress: () => {
                        // Eliminar del state
                        eliminarProducto(id);
                    }
                }, 
                { text: 'Cancelar', style: 'cancel'}
            ]
        )
    }

    return (
        <View style={globalStyles.contenedor}>
            <ScrollView style={globalStyles.contenido}>
                <Text style={globalStyles.titulo}>Resumen del Pedido</Text>

                {pedido.length === 0 && (
                    <Text style={{ textAlign: 'center', color: '#666', marginVertical: 20 }}>
                        No hay productos en tu pedido.
                    </Text>
                )}

                {pedido.map((platillo, i) => {
                    const { cantidad, nombre, imagen, id, precio } = platillo;
                    return (
                        <View key={id + i} style={styles.item}>
                            <Image
                                style={styles.imagen}
                                source={{ uri: imagen }}
                            />
                            <View style={styles.body}>
                                <Text style={styles.nombre}>{nombre}</Text>
                                <Text style={styles.texto}>Cantidad: {cantidad}</Text>
                                <Text style={styles.texto}>Precio: $ {precio}</Text>

                                <Button
                                    mode="contained"
                                    style={styles.botonEliminar}
                                    onPress={ () => confirmarEliminacion(id) }
                                >
                                    <Text style={[globalStyles.botonTexto, { color: '#FFF'}]}>Eliminar</Text>
                                </Button>
                            </View>
                        </View>
                    )
                })}

                <Text style={globalStyles.cantidad}>Total a Pagar: $ {total}</Text>

                <Button
                    mode="contained"
                    style={styles.botonSeguir}
                    onPress={ () => navigation.reset({
                        index: 0,
                        routes: [{ name: 'Menu' }],
                    }) }
                >
                    <Text style={[globalStyles.botonTexto, { color: '#FFF'}]}>Seguir Pidiendo</Text>
                </Button>
            </ScrollView>

            <View style={styles.footer}>
                <Button
                    mode="contained"
                    style={globalStyles.boton}
                    onPress={ () => progresoPedido() }
                >
                    <Text style={globalStyles.botonTexto}>Ordenar Pedido</Text>
                </Button>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    item: {
        flexDirection: 'row',
        padding: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 8,
        backgroundColor: '#FFF',
    },
    imagen: {
        width: 80,
        height: 80,
        borderRadius: 4,
    },
    body: {
        flex: 1,
        marginLeft: 16,
    },
    nombre: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: 4,
    },
    texto: {
        fontSize: 14,
        color: '#666',
        marginBottom: 2,
    },
    botonEliminar: {
        marginTop: 12,
        backgroundColor: '#d32f2f',
    },
    botonSeguir: {
        marginTop: 20,
        backgroundColor: '#000',
    },
    footer: {
        padding: 16,
        backgroundColor: '#FFF',
        marginBottom: 40,
    },
});

export default ResumenPedido;
