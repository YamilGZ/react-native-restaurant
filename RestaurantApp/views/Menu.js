import { Text } from "react-native";
import { useContext, useEffect } from "react";
import FirebaseContext from "../context/firebase/firebaseContext";

const Menu = () => {

    // context de Firebase
    const { menu, obtenerProductos } = useContext(FirebaseContext);

    useEffect(() => {
        obtenerProductos();

    }, []);
    console.log(menu)

    return ( 
    <>
        <Text>Menu</Text>
    </>
    );
}
 
export default Menu;