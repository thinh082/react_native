import { StyleSheet } from "react-native";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";
import MenuScreen from "./Screen/MenuScreen";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Discover from "./Screen/Discover";
export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={["top", "left", "right", "bottom"]}>
        <Discover />
        <Toast config={toastConfig}></Toast>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
