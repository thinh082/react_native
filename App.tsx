import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import RegisterScreen from "./Screen/RegisterScreen";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";
export default function App() {
  return (
    <View style={styles.container}>
      <RegisterScreen></RegisterScreen>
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
