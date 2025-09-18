import { StatusBar } from "expo-status-bar";
import { StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import RegisterScreen from "./Screen/RegisterScreen";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";
import LabIScreen from "./Screen/LabIScreen";
import ContactsScreen from "./Screen/ContactScreen";
import StudentList from "./Screen/XemThongTinScreen";
import AddStudentScreen from "./Screen/AddStudentScreen";
import EditStudent from "./Screen/EditStudentScreen";
import DeleteStudent from "./Screen/DeleteStudentScreen";

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
        <DeleteStudent />
        <StatusBar style="auto" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F5F9", // có thể đổi màu nền cho đồng nhất
  },
});
