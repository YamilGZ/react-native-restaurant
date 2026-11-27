import { View, StyleSheet } from "react-native";
import { Button, Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import globalStyles from '../styles/global'
import type { RootStackParamList } from '../types';

const NuevaOrden = () => {

    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    return (
        <View style={[globalStyles.contenedor, globalStyles.contenido, styles.contenido]}>
            <Button
                mode="contained"
                style={globalStyles.boton}
                onPress={() => navigation.navigate('Menu')}
            >
                <Text style={globalStyles.botonTexto}>Crear Nueva Orden</Text>
            </Button>
        </View>
    );
}

const styles = StyleSheet.create({
    contenido: {
        flexDirection: 'column',
        justifyContent: 'center'
    }
})

export default NuevaOrden;
