import { useContext } from 'react';
import { Button, Text } from 'react-native-paper';
import globalStyles from '../../styles/global';
import { useNavigation } from '@react-navigation/native';

import PedidoContext from '../../context/pedidos/pedidosContext';

export default function BotonResumen() {

  // leer el objeto de pedido
  const { pedido } = useContext(PedidoContext);

  // Hook para redireccionar
  const navigation = useNavigation();

  if(pedido.length === 0) return null;

  return (
    <Button 
        style={globalStyles.boton}
        onPress={() => navigation.navigate('ResumenPedido')}
    >
        <Text style={globalStyles.botonTexto}>Ir a Pedido</Text>
    </Button>
  )
}
