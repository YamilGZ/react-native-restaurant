import React, { useContext, useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, BackHandler } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Text } from 'react-native-paper';
import { doc, onSnapshot } from 'firebase/firestore';

import globalStyles from '../styles/global';
import PedidoContext from '../context/pedidos/pedidosContext';
import firebase from '../firebase';
import type { OrdenGuardada, RootStackParamList } from '../types';

/** Documento de la orden con los campos extra que escribe el panel web. */
type OrdenDoc = OrdenGuardada & {
    tiempoinicio?: unknown
    completadoEn?: unknown
}

/**
 * Convierte el campo 'creado' a milisegundos.
 * Puede venir como Timestamp de Firestore o como número (Date.now()).
 */
const aMilisegundos = (creado: unknown): number | null => {
    if (typeof creado === 'number') {
        return Number.isFinite(creado) ? creado : null;
    }

    if (creado && typeof (creado as { toMillis?: unknown }).toMillis === 'function') {
        return (creado as { toMillis: () => number }).toMillis();
    }

    return null;
}

const ProgresoPedido = () => {

    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const contexto = useContext(PedidoContext);

    const idpedido = contexto?.idpedido ?? '';

    const [ tiempo, guardarTiempo ] = useState(0);
    const [ completado, guardarCompletado ] = useState(false);
    const [ tiempoRestante, guardarTiempoRestante ] = useState(0);
    const [ creado, guardarCreado ] = useState<unknown>(null);

    // Momento en que la cocina definió el tiempo de entrega. El plazo corre
    // desde acá, no desde la creación, así elegir el tiempo con demora no
    // da la orden por lista antes de tiempo.
    const [ tiempoInicio, guardarTiempoInicio ] = useState<unknown>(null);

    // Platillos de la orden, para mostrarlos junto al estado
    const [ items, guardarItems ] = useState<OrdenGuardada['orden']>([]);

    // Mensaje de error de lectura o de orden inexistente. Sin esto la pantalla
    // se quedaba esperando el tiempo de entrega para siempre.
    const [ error, guardarError ] = useState<string | null>(null);

    // Cambia de valor para volver a suscribirse cuando el cliente reintenta
    const [ reintento, guardarReintento ] = useState(0);

    // Escuchar cambios de la orden en Firestore
    useEffect(() => {
        // Sin id de pedido no hay nada que escuchar
        if (!idpedido) return;

        const ordenRef = doc(firebase.db, 'ordenes', idpedido);

        // Se guarda el unsubscribe para cancelar la escucha al desmontar
        const unsubscribe = onSnapshot(ordenRef, (docSnapshot) => {
            // El documento pudo borrarse o el id quedó viejo: sin este aviso
            // la pantalla seguiría esperando el tiempo de entrega para siempre.
            if (!docSnapshot.exists()) {
                guardarError('No encontramos su orden.');
                return;
            }

            const data = docSnapshot.data() as OrdenDoc;

            guardarError(null);
            guardarTiempo(typeof data.tiempoentrega === 'number' ? data.tiempoentrega : 0);
            guardarCompletado(Boolean(data.completado));
            guardarCreado(data.creado ?? null);
            guardarTiempoInicio(data.tiempoinicio ?? null);
            guardarItems(data.orden ?? []);
        }, (err) => {
            console.error('Error al leer la orden:', err);
            guardarError('No se pudo leer su orden. Revisa tu conexión e inténtalo de nuevo.');
        });

        return unsubscribe;
    }, [idpedido, reintento]);

    // Bloquear el botón de retroceso físico de Android
    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            return true;
        });

        return () => backHandler.remove();
    }, []);

    // Countdown: actualiza el tiempo restante cada segundo.
    // El plazo corre desde que la cocina define el tiempo (tiempoinicio).
    // Si la orden es anterior a ese campo se usa la creación como respaldo,
    // así el tiempo restante es correcto aunque se salga y se vuelva a entrar.
    useEffect(() => {
        if (tiempo <= 0 || completado) return;

        const base = aMilisegundos(tiempoInicio) ?? aMilisegundos(creado) ?? Date.now();
        const targetTime = base + tiempo * 60000;

        const actualizar = () => {
            const restante = Math.max(0, Math.ceil((targetTime - Date.now()) / 1000));
            guardarTiempoRestante(restante);

            if (restante === 0) {
                guardarCompletado(true);
            }
        };

        // Se ejecuta de inmediato para no mostrar 00:00 durante el primer segundo
        actualizar();

        const interval = setInterval(actualizar, 1000);

        return () => clearInterval(interval);
    }, [tiempo, completado, creado, tiempoInicio]);

    // Formatear segundos a mm:ss
    const formatearTiempo = (segundos: number): string => {
        const m = Math.floor(segundos / 60);
        const s = segundos % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }

    // Sin id de pedido (por ejemplo, tras reiniciar la app) no hay progreso que mostrar
    if (!idpedido) {
        return (
            <View style={globalStyles.contenedor}>
                <ScrollView contentContainerStyle={styles.scrollContenido}>
                    <Text style={styles.centrado}>No hay un pedido activo.</Text>
                    <Text style={styles.centrado}>Crea una nueva orden para comenzar.</Text>

                    <Button
                        mode="contained"
                        style={[ globalStyles.boton, styles.botonFinal ]}
                        onPress={() => navigation.reset({
                            index: 0,
                            routes: [{ name: 'NuevaOrden' }],
                        })}
                    >
                        <Text style={globalStyles.botonTexto}>Crear Nueva Orden</Text>
                    </Button>
                </ScrollView>
            </View>
        )
    }

    // No se pudo leer la orden o el documento no existe
    if (error) {
        return (
            <View style={globalStyles.contenedor}>
                <ScrollView contentContainerStyle={styles.scrollContenido}>
                    <Text style={styles.centrado}>{error}</Text>
                    <Text style={styles.centrado}>
                        Podés volver a intentarlo o comenzar una orden nueva.
                    </Text>

                    <Button
                        mode="contained"
                        style={[ globalStyles.boton, styles.botonFinal ]}
                        onPress={() => {
                            // Al limpiar el error y cambiar el reintento se
                            // vuelve a crear la suscripción a Firestore.
                            guardarError(null);
                            guardarReintento(reintentoActual => reintentoActual + 1);
                        }}
                    >
                        <Text style={globalStyles.botonTexto}>Volver a Intentar</Text>
                    </Button>

                    <Button
                        mode="text"
                        style={styles.botonSecundario}
                        onPress={() => navigation.reset({
                            index: 0,
                            routes: [{ name: 'NuevaOrden' }],
                        })}
                    >
                        <Text style={globalStyles.botonTexto}>Crear Una Orden Nueva</Text>
                    </Button>
                </ScrollView>
            </View>
        )
    }

    return (
        <View style={globalStyles.contenedor}>
            {/* ScrollView para que la lista de platillos no se corte en pantallas chicas */}
            <ScrollView contentContainerStyle={styles.scrollContenido}>
                { tiempo === 0 && !completado && (
                    <>
                        <Text style={styles.centrado}>Hemos recibido tu orden...</Text>
                        <Text style={styles.centrado}>Estamos calculando el tiempo de entrega</Text>
                    </>
                )}

                { !completado && tiempo > 0 && (
                    <>
                        <Text style={styles.centrado}>Su orden estará lista en:</Text>
                        <Text style={styles.tiempo}>{formatearTiempo(tiempoRestante)}</Text>
                    </>
                )}

                { completado && (
                    <>
                        <Text variant="headlineLarge" style={styles.textoCompletado}>Su Orden</Text>

                        {/* Lista de lo pedido, con cantidades */}
                        <View style={styles.lista}>
                            {items.map((item, i) => (
                                <Text key={i} style={styles.itemOrden}>
                                    {item.cantidad} x {item.nombre}
                                </Text>
                            ))}
                        </View>

                        <Text variant="headlineLarge" style={styles.textoLista}>Esta Lista</Text>
                        <Text variant="headlineSmall" style={styles.textoCompletado}>Por favor, pase a recoger su pedido</Text>

                        <Button
                            mode="contained"
                            style={[ globalStyles.boton, styles.botonFinal ]}
                            onPress={() => navigation.reset({
                                index: 0,
                                routes: [{ name: 'NuevaOrden' }],
                            })}
                        >
                            <Text style={globalStyles.botonTexto}>Comenzar Una Orden Nueva</Text>
                        </Button>
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    scrollContenido: {
        flexGrow: 1,
        marginTop: 50,
        paddingHorizontal: '2.5%',
        paddingBottom: 40,
    },
    centrado: {
        textAlign: 'center',
        color: '#333',
    },
    botonFinal: {
        marginTop: 40,
    },
    botonSecundario: {
        marginTop: 12,
    },
    tiempo: {
        marginBottom: 20,
        fontSize: 60,
        textAlign: 'center',
        marginTop: 80,
        color: '#333',
    },
    textoCompletado: {
        textAlign: 'center',
        textTransform: 'uppercase',
        marginBottom: 20,
        color: '#333',
    },
    textoLista: {
        textAlign: 'center',
        textTransform: 'uppercase',
        marginTop: 30,
        marginBottom: 20,
        color: '#333',
    },
    lista: {
        marginTop: 20,
        paddingHorizontal: 30,
    },
    itemOrden: {
        fontSize: 18,
        textAlign: 'center',
        color: '#000',
        marginBottom: 8,
    }
});

export default ProgresoPedido;
