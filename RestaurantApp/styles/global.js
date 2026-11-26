import { StyleSheet } from 'react-native';

const globalStyles = StyleSheet.create({
    container: {
        flex: 1
    },
    contenedor: {
        flex: 1,
        backgroundColor: '#FFF'
    },
    contenido: {
        marginHorizontal: '2.5%',
        flex: 1
    },
    boton: {
        backgroundColor: '#ffda00'
    },
    botonTexto: {
        textTransform: 'uppercase',
        fontWeight: 'bold',
        color: '#000'
    },
    titulo: {
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 20,
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000'
    },
    imagen: {
        height: 300,
        width: '100%',
        borderRadius: 8,
    },
    cantidad: {
        marginVertical: 20,
        textAlign: 'center',
        fontSize: 24,
        fontWeight: 'bold',
    }
})

export default globalStyles;
