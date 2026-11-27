import { StatusBar } from "react-native";
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider, MD3LightTheme } from 'react-native-paper';

import DetallePlatillo from './views/DetallePlatillo'
import FormularioPlatillo from './views/FormularioPlatillo'
import Menu from './views/Menu'
import NuevaOrden from './views/NuevaOrden'
import ResumenPedido from './views/ResumenPedido'
import ProgresoPedido from './views/ProgresoPedido'

// componentes
import BotonResumen from './components/ui/BotonResumen';

// import state de context
import FirebaseState from './context/firebase/firebaseState';
import PedidoState from './context/pedidos/pedidosState';

import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>()

// Render del botón del header definido fuera de App para que no se recree
// en cada render (evita remontar el componente y el warning de lint).
const renderBotonResumen = () => <BotonResumen />

export default function App() {

  return (
    <>
      <StatusBar barStyle="dark-content" />
      <PaperProvider theme={MD3LightTheme}>
        <FirebaseState>
          <PedidoState>
            <NavigationContainer>
            <Stack.Navigator
              screenOptions={{
                animation: 'slide_from_right',
                headerTitleAlign: 'center',
                headerStyle: {
                  backgroundColor: '#ffda00'
                },
                headerTitleStyle: {
                  fontWeight: 'bold'
                },
                headerTintColor: '#000'
              }}
            >
              <Stack.Screen
                name="NuevaOrden"
                component={NuevaOrden}
                options={{
                  title: 'Nueva Orden'
                }}
              />
              <Stack.Screen
                name="Menu"
                component={Menu}
                options={{
                  title: 'Nuestro Menú',
                  headerRight: renderBotonResumen
                }}
              />
              <Stack.Screen
                name="DetallePlatillo"
                component={DetallePlatillo}
                options={{
                  title: 'Detalle Platillo'
                }}
              />
              <Stack.Screen
                name="FormularioPlatillo"
                component={FormularioPlatillo}
                options={{
                  title: 'Ordenar Platillo'
                }}
              />
              <Stack.Screen
                name="ResumenPedido"
                component={ResumenPedido}
                options={{
                  title: 'Resumen del Pedido',
                  headerBackVisible: false
                }}
              />
              <Stack.Screen
                name="ProgresoPedido"
                component={ProgresoPedido}
                options={{
                  title: 'Progreso de Pedido',
                  headerBackVisible: false
                }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </PedidoState>
      </FirebaseState>
    </PaperProvider>
    </>
  );
}
