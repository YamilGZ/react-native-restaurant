import React, { useContext, useEffect, useRef, useState } from 'react';
import { View, Image, ScrollView, StyleSheet, Alert, BackHandler, Modal, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Text } from 'react-native-paper';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';

import globalStyles from '../styles/global';
import PedidoContext from '../context/pedidos/pedidosContext';
import SelectorCantidad from '../components/ui/SelectorCantidad';
import firebase from '../firebase';
import type { OrdenGuardada, RootStackParamList } from '../types';

// Tiempo máximo que el overlay de carga puede quedar visible (20 segundos)
const TIEMPO_MAXIMO_ENVIO = 20000;

const ResumenPedido = () => {

    // Hook para redireccionar
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    // Context de pedido. El total lo mantiene el reducer junto con el carrito.
    const contexto = useContext(PedidoContext);

    // Evita enviar la orden dos veces si se presiona Confirmar repetidamente
    const enviandoRef = useRef(false);

    // Documento de la orden en curso. Se crea antes de escribir y se reutiliza
    // al reintentar: el id lo genera el cliente, así que un segundo intento
    // sobrescribe la misma orden en lugar de crear una nueva si el primero
    // llegó a guardarse.
    const ordenRef = useRef<ReturnType<typeof doc> | null>(null);

    // Muestra el spinner mientras Firestore escribe la orden
    const [enviando, guardarEnviando] = useState(false);

    // Referencia al temporizador que limita cuánto puede durar el overlay
    const temporizadorRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Si la pantalla se desmonta con el temporizador armado, se cancela
    useEffect(() => {
        return () => {
            if (temporizadorRef.current) {
                clearTimeout(temporizadorRef.current);
            }
        };
    }, []);

    // Bloquear el botón de retroceso físico de Android
    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            return true;
        });

        return () => backHandler.remove();
    }, []);

    const cancelarTemporizador = () => {
        if (temporizadorRef.current) {
            clearTimeout(temporizadorRef.current);
            temporizadorRef.current = null;
        }
    }

    // Sin Provider no hay pedido que mostrar
    if (!contexto) {
        return null;
    }

    const { pedido, total, eliminarProducto, actualizarCantidad, pedidoRealizado } = contexto;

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

                        // Muestra el overlay mientras se escribe en Firestore
                        guardarEnviando(true);

                        // Sin conexión, la escritura de Firestore queda pendiente
                        // y no resuelve ni falla: pasado el plazo se libera la
                        // pantalla para que el usuario no quede encerrado.
                        temporizadorRef.current = setTimeout(() => {
                            temporizadorRef.current = null;
                            enviandoRef.current = false;
                            guardarEnviando(false);

                            Alert.alert(
                                'El envío está tardando más de lo esperado',
                                'Revisa tu conexión e inténtalo de nuevo.'
                            );
                        }, TIEMPO_MAXIMO_ENVIO);

                        // Se descartan la imagen de cada ítem y el id interno
                        // de la línea antes de guardar: la imagen va en base64
                        // y haría que el documento supere el límite de 1 MiB de
                        // Firestore. La orden solo necesita id, nombre, precio,
                        // cantidad y total.
                        const orden: OrdenGuardada['orden'] = pedido.map(item => ({
                            id: item.id,
                            nombre: item.nombre,
                            precio: item.precio,
                            categoria: item.categoria,
                            descripcion: item.descripcion,
                            cantidad: item.cantidad,
                            total: item.total,
                        }));

                        // crear un objeto
                        const pedidoObj: OrdenGuardada = {
                            tiempoentrega: 0,
                            completado: false,
                            total: Number(total),
                            orden, // array sin imágenes
                            // Timestamp del servidor: la web lo lee con .toMillis() para ordenar
                            creado: serverTimestamp()
                        }

                        // Se reutiliza la referencia si ya había un envío
                        // pendiente, para que el reintento no duplique la orden
                        if (!ordenRef.current) {
                            ordenRef.current = doc(collection(firebase.db, 'ordenes'));
                        }

                        const pedidoRef = ordenRef.current;

                        try {
                            await setDoc(pedidoRef, pedidoObj);

                            cancelarTemporizador();
                            ordenRef.current = null;
                            pedidoRealizado(pedidoRef.id);

                            // redireccionar a progreso sin posibilidad de volver atrás
                            navigation.reset({
                                index: 0,
                                routes: [{ name: 'ProgresoPedido' }],
                            });
                        } catch (error) {
                            console.error('Error al guardar la orden:', error);

                            cancelarTemporizador();
                            enviandoRef.current = false;

                            // Se oculta el overlay para que el usuario pueda reintentar
                            guardarEnviando(false);

                            // Aviso visible: antes el fallo solo quedaba en consola
                            Alert.alert(
                                'No se pudo enviar el pedido',
                                'Revisa tu conexión e inténtalo de nuevo.'
                            );
                        }
                    }
                },
                { text: 'Cancelar', style: 'cancel'}
            ]
        )
    }

    // Elimina un producto del arreglo de pedido.
    // Se identifica por su posición: el mismo platillo puede estar dos veces.
    const confirmarEliminacion = (indice: number) => {
        Alert.alert(
            '¿Deseas eliminar este artículo?',
            'Una vez eliminado no se puede recuperar',
            [
                {
                    text: 'Confirmar',
                    onPress: () => {
                        // Eliminar del state
                        eliminarProducto(indice);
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
                    <Text style={styles.pedidoVacio}>
                        No hay productos en tu pedido.
                    </Text>
                )}

                {pedido.map((platillo, i) => {
                    const { cantidad, nombre, imagen, precio, total: subtotal, lineaId } = platillo;
                    return (
                        <View key={lineaId} style={styles.item}>
                            <Image
                                style={styles.imagen}
                                source={{ uri: imagen }}
                            />
                            <View style={styles.body}>
                                <Text style={styles.nombre}>{nombre}</Text>

                                {/* Editar la cantidad sin volver a pedir el mismo platillo */}
                                <View style={styles.filaCantidad}>
                                    <Text style={[styles.texto, styles.etiquetaCantidad]}>Cantidad:</Text>
                                    <SelectorCantidad
                                        compacto
                                        cantidad={cantidad}
                                        onCambiar={ (nueva) => actualizarCantidad(i, nueva) }
                                    />
                                </View>

                                {/* Bloque de precios: unitario en gris y subtotal
                                    en negrita, separados para que no se confundan */}
                                <View style={styles.detallePrecio}>
                                    <Text style={styles.precio}>Precio unitario: $ {precio}</Text>

                                    {cantidad > 1 && (
                                        <Text style={styles.subtotal}>Subtotal: $ {subtotal}</Text>
                                    )}
                                </View>

                                <Button
                                    mode="contained"
                                    style={styles.botonEliminar}
                                    onPress={ () => confirmarEliminacion(i) }
                                >
                                    <Text style={[globalStyles.botonTexto, styles.textoBlanco]}>Eliminar</Text>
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
                    <Text style={[globalStyles.botonTexto, styles.textoBlanco]}>Seguir Pidiendo</Text>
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

            {/* Capa de carga: cubre la pantalla y bloquea los toques mientras
                Firestore escribe la orden, que puede tardar unos segundos */}
            <Modal
                visible={enviando}
                transparent
                animationType="fade"
                statusBarTranslucent
                onRequestClose={ () => { /* bloquea el botón atrás de Android */ } }
            >
                {/* accessibilityViewIsModal hace que el lector de pantalla
                    ignore el resumen que queda detrás del aviso */}
                <View style={styles.overlay} accessibilityViewIsModal>
                    {/* Tarjeta oscura: separa el aviso del contenido de
                        fondo para que el spinner y el texto se lean bien */}
                    <View
                        style={styles.cargando}
                        accessible
                        accessibilityRole="progressbar"
                        accessibilityLiveRegion="polite"
                        accessibilityLabel="Enviando su pedido"
                    >
                        {/* Tamaño fijo en dp: "large" se veía demasiado chico */}
                        <ActivityIndicator size={56} color="#FFF" />
                        <Text style={styles.overlayTexto}>Enviando su pedido...</Text>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    pedidoVacio: {
        textAlign: 'center',
        color: '#666',
        marginVertical: 20,
    },
    textoBlanco: {
        color: '#FFF',
    },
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
        marginBottom: 10,
    },
    texto: {
        fontSize: 14,
        color: '#666',
        marginBottom: 2,
    },
    filaCantidad: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
    },
    etiquetaCantidad: {
        marginRight: 10,
        marginBottom: 0,
    },
    detallePrecio: {
        gap: 6,
    },
    precio: {
        fontSize: 13,
        color: '#666',
    },
    subtotal: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
    },
    botonEliminar: {
        marginTop: 18,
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
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        // Oscurece el resumen de fondo sin ocultarlo del todo
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
    },
    cargando: {
        alignItems: 'center',
        gap: 18,
        paddingVertical: 28,
        paddingHorizontal: 36,
        borderRadius: 16,
        backgroundColor: '#1C1C1C',
    },
    overlayTexto: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default ResumenPedido;
