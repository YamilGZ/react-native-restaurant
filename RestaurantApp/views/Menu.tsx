import React, { useContext, Fragment } from 'react';
import { StyleSheet, View, Text, Image, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import globalStyles from '../styles/global';
import FirebaseContext from '../context/firebase/firebaseContext';
import PedidoContext from '../context/pedidos/pedidosContext';
import type { PlatilloSeleccionado, RootStackParamList } from '../types';

const Menu = () => {

    // Hook de navegación
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    // Espacio de la barra de navegación del sistema, para no tapar el último platillo
    const insets = useSafeAreaInsets();

    // Context de Firebase: el menú, el estado de carga y el error vienen del
    // Provider, que se encarga de suscribirse y desuscribirse de Firestore.
    const firebaseContexto = useContext(FirebaseContext);

    // Context de pedido
    const pedidoContexto = useContext(PedidoContext);

    // Sin Providers no hay menú ni pedido que mostrar
    if (!firebaseContexto || !pedidoContexto) {
        return null;
    }

    const { menu, cargando, error } = firebaseContexto;
    const { seleccionarPlatillo } = pedidoContexto;

    const mostrarHeading = (categoria: string, i: number) => {
        if (menu.length === 0) return null;

        if (i > 0) {
            const categoriaAnterior = menu[i - 1].categoria;
            if (categoriaAnterior !== categoria) {
                return (
                    <View style={styles.separador}>
                        <Text style={styles.separadorTexto}>{categoria}</Text>
                    </View>
                )
            }
        } else {
            return (
                <View style={styles.separador}>
                    <Text style={styles.separadorTexto}>{categoria}</Text>
                </View>
            )
        }
    }

    return (
        <ScrollView
            style={globalStyles.contenedor}
            contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        >
            {cargando ? (
                <View style={styles.cargando}>
                    <ActivityIndicator size="large" color="#000" />
                </View>
            ) : error ? (
                <View style={styles.cargando}>
                    <Text style={styles.error}>{error}</Text>
                </View>
            ) : menu.length === 0 ? (
                <View style={styles.cargando}>
                    <Text style={styles.vacio}>No hay platillos disponibles por ahora.</Text>
                </View>
            ) : (
            <View style={styles.lista}>
                {menu.map((platillo, i) => {
                    const { imagen, nombre, descripcion, categoria, precio, id } = platillo;

                    return (
                        <Fragment key={id}>
                            {mostrarHeading(categoria, i)}
                            <TouchableOpacity
                                style={styles.item}
                                activeOpacity={0.8}
                                onPress={ () => {
                                    // La línea del pedido no guarda 'existencia'
                                    const platillo2: PlatilloSeleccionado = {
                                        id: platillo.id,
                                        nombre: platillo.nombre,
                                        precio: platillo.precio,
                                        categoria: platillo.categoria,
                                        descripcion: platillo.descripcion,
                                        imagen: platillo.imagen,
                                    };

                                    seleccionarPlatillo(platillo2);
                                    navigation.navigate("DetallePlatillo");
                                }}
                            >
                                <Image
                                    source={{ uri: imagen }}
                                    style={styles.imagen}
                                />
                                <View style={styles.body}>
                                    <Text style={styles.nombre}>{nombre}</Text>
                                    <Text
                                        style={styles.descripcion}
                                        numberOfLines={2}
                                    >
                                        {descripcion}
                                    </Text>
                                    <Text style={styles.precio}>Precio: $ {precio}</Text>
                                </View>
                            </TouchableOpacity>
                        </Fragment>
                    )
                })}
            </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    lista: {
        backgroundColor: '#FFF',
    },
    vacio: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    error: {
        fontSize: 16,
        color: '#b91c1c',
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    cargando: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 400,
    },
    separador: {
        backgroundColor: '#000',
        paddingVertical: 8,
        paddingHorizontal: 16,
    },
    separadorTexto: {
        color: '#FFDA00',
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    item: {
        flexDirection: 'row',
        padding: 16,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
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
    },
    descripcion: {
        fontSize: 14,
        color: '#666',
        marginVertical: 4,
    },
    precio: {
        fontSize: 14,
        color: '#000',
    },
});

export default Menu;
