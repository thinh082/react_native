import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import LoginScreen from "./Screen/LoginScreen";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";
import RegisterScreen from "./Screen/RegisterScreen";
import Caculator from "./Screen/CaculatorScreen";
export default function App() {
  return (
    <View style={styles.container}>
      <Caculator></Caculator>
      <Toast config={toastConfig}></Toast>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
