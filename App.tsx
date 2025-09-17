import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import RegisterScreen from "./Screen/RegisterScreen";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";
import HomeScreen from "./Screen/HomeScreen";
export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <HomeScreen />
        <Toast config={toastConfig} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
