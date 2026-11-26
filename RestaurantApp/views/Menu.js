import React, { useContext, useEffect, useState, Fragment } from 'react';
import { StyleSheet, View, Text, Image, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import globalStyles from '../styles/global';
import { useNavigation } from '@react-navigation/native';
import FirebaseContext from '../context/firebase/firebaseContext';
import PedidoContext from '../context/pedidos/pedidosContext';

const Menu = () => {

    // Context de Firebase
    const { menu, obtenerProductos } = useContext(FirebaseContext);

    // Context de pedido
    const { seleccionarPlatillo } = useContext(PedidoContext);

    // Hook para redireccionar
    const navigation = useNavigation();

    // State para el spinner de carga
    const [ cargando, guardarCargando ] = useState(true);

    useEffect(() => {
        obtenerProductos();
    }, []);

    // Ocultar spinner cuando lleguen los productos
    useEffect(() => {
        if ((menu || []).length > 0) {
            guardarCargando(false);
        }
    }, [menu]);

    const mostrarHeading = (categoria, i) => {
        if (!menu || menu.length === 0) return null;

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
        <ScrollView style={globalStyles.contenedor}>
            {cargando ? (
                <View style={styles.cargando}>
                    <ActivityIndicator size="large" color="#000" />
                </View>
            ) : (
            <View style={{ backgroundColor: '#FFF' }}>
                {(menu || []).map((platillo, i) => {
                    const { imagen, nombre, descripcion, categoria, precio, id } = platillo;

                    return (
                        <Fragment key={id}>
                            {mostrarHeading(categoria, i)}
                            <TouchableOpacity
                                style={styles.item}
                                activeOpacity={0.8}
                                onPress={ () => {
                                    // Eliminar algunas propiedades del platillo
                                    const { existencia, ...platillo2 } = platillo;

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
