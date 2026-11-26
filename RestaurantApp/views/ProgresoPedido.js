import React, { useContext, useEffect } from 'react';
import { View, Image, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Text } from 'react-native-paper';
import { collection, addDoc } from 'firebase/firestore';

import globalStyles from '../styles/global';
import PedidoContext from '../context/pedidos/pedidosContext';
import firebase from '../firebase';

const ProgresoPedido = () => {

    // Context de pedido
    const { idpedido } = useContext(PedidoContext);

    return ( 
    <>
        <Text>{ idpedido }</Text>
    </>
    );
}
 
export default ProgresoPedido;