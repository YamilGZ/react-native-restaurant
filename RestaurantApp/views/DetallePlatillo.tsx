import React, { useContext } from 'react';
import { View, Image, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Card, Text } from 'react-native-paper';

import globalStyles from '../styles/global';
import PedidoContext from '../context/pedidos/pedidosContext';
import type { RootStackParamList } from '../types';

const DetallePlatillo = () => {

    // Hook de navegación (siempre se llama, aunque no haya platillo)
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    // Pedido context
    const contexto = useContext(PedidoContext);

    // Sin Provider o sin platillo seleccionado no hay nada que mostrar
    if (!contexto || !contexto.platillo) {
        return null;
    }

    const { nombre, imagen, descripcion, precio } = contexto.platillo;

    return (
        <View style={globalStyles.contenedor}>
            <ScrollView style={globalStyles.contenido}>
                <Text variant="headlineLarge" style={globalStyles.titulo}>{nombre}</Text>

                <Card style={styles.card}>
                    <Card.Content>
                        <Image style={globalStyles.imagen} source={{ uri: imagen }} />

                        <Text style={styles.descripcion}>{descripcion}</Text>
                        <Text style={globalStyles.cantidad}>Precio: $ {precio}</Text>
                    </Card.Content>
                </Card>
            </ScrollView>

            <View style={styles.footer}>
                <Button
                    mode="contained"
                    style={globalStyles.boton}
                    onPress={() => navigation.navigate('FormularioPlatillo')}
                >
                    <Text style={globalStyles.botonTexto}>Ordenar Platillo</Text>
                </Button>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        marginBottom: 20,
    },
    descripcion: {
        marginTop: 20,
        color: '#333',
    },
    footer: {
        padding: 16,
        backgroundColor: '#FFF',
        marginBottom: 40
    },
});

export default DetallePlatillo;
