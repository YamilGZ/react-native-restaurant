import { useContext } from 'react';
import { Button, Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import globalStyles from '../../styles/global';
import PedidoContext from '../../context/pedidos/pedidosContext';
import type { RootStackParamList } from '../../types';

export default function BotonResumen() {

  // Hook para redireccionar (siempre se llama, aunque no haya pedido)
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // leer el objeto de pedido
  const contexto = useContext(PedidoContext);

  // Sin Provider o sin pedido no hay botón que mostrar
  if (!contexto || contexto.pedido.length === 0) return null;

  return (
    <Button
        style={globalStyles.boton}
        onPress={() => navigation.navigate('ResumenPedido')}
    >
        <Text style={globalStyles.botonTexto}>Ir a Pedido</Text>
    </Button>
  )
}
