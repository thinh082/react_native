import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import LoginScreen from "./Screen/LoginScreen";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";
export default function App() {
  return (
    <View style={styles.container}>
      <LoginScreen></LoginScreen>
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
