import React, { useContext, useEffect, useState } from 'react';
import { View, StyleSheet, BackHandler } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Text } from 'react-native-paper';
import { doc, onSnapshot } from 'firebase/firestore';

import globalStyles from '../styles/global';
import PedidoContext from '../context/pedidos/pedidosContext';
import firebase from '../firebase';

const ProgresoPedido = () => {

    const navigation = useNavigation();

    const { idpedido } = useContext(PedidoContext);

    const [ tiempo, guardarTiempo ] = useState(0);
    const [ completado, guardarCompletado ] = useState(false);
    const [ tiempoRestante, guardarTiempoRestante ] = useState(0);

    // Escuchar cambios de la orden en Firestore
    useEffect(() => {
        const obtenerProducto = () => {
            const ordenRef = doc(firebase.db, 'ordenes', idpedido);
            onSnapshot(ordenRef, (docSnapshot) => {
                if (docSnapshot.exists()) {
                    const data = docSnapshot.data();
                    guardarTiempo(data.tiempoentrega);
                    guardarCompletado(data.completado);
                }
            });
        }

        if (idpedido) {
            obtenerProducto();
        }
    }, [idpedido]);

    // Bloquear el botón de retroceso físico de Android
    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            return true;
        });

        return () => backHandler.remove();
    }, []);

    // Countdown: actualiza el tiempo restante cada segundo
    useEffect(() => {
        if (tiempo <= 0 || completado) return;

        const targetTime = Date.now() + tiempo * 60000;

        const interval = setInterval(() => {
            const restante = Math.max(0, Math.ceil((targetTime - Date.now()) / 1000));
            guardarTiempoRestante(restante);

            if (restante === 0) {
                clearInterval(interval);
                guardarCompletado(true);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [tiempo, completado]);

    // Formatear segundos a mm:ss
    const formatearTiempo = (segundos) => {
        const m = Math.floor(segundos / 60);
        const s = segundos % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }

    return (
        <View style={globalStyles.contenedor}>
            <View style={[ globalStyles.contenido, { marginTop: 50 } ]}>
                { tiempo === 0 && !completado && (
                    <>
                        <Text style={{ textAlign: 'center' }}>Hemos recibido tu orden...</Text>
                        <Text style={{ textAlign: 'center' }}>Estamos calculando el tiempo de entrega</Text>
                    </>
                )}

                { !completado && tiempo > 0 && (
                    <>
                        <Text style={{ textAlign: 'center' }}>Su orden estará lista en:</Text>
                        <Text style={styles.tiempo}>{formatearTiempo(tiempoRestante)}</Text>
                    </>
                )}

                { completado && (
                    <>
                        <Text variant="headlineLarge" style={styles.textoCompletado}>Orden Lista</Text>
                        <Text variant="headlineSmall" style={styles.textoCompletado}>Por favor, pase a recoger su pedido</Text>

                        <Button
                            mode="contained"
                            style={[ globalStyles.boton, { marginTop: 100 } ]}
                            onPress={() => navigation.reset({
                                index: 0,
                                routes: [{ name: 'NuevaOrden' }],
                            })}
                        >
                            <Text style={globalStyles.botonTexto}>Comenzar Una Orden Nueva</Text>
                        </Button>
                    </>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    tiempo: {
        marginBottom: 20,
        fontSize: 60,
        textAlign: 'center',
        marginTop: 80,
    },
    textoCompletado: {
        textAlign: 'center',
        textTransform: 'uppercase',
        marginBottom: 20,
    }
});

export default ProgresoPedido;
