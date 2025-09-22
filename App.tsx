import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import Dropdown from "./Screen/DropDownScreen";

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Demo Dropdown</Text>

      <View style={styles.dropdownContainer}>
        <Dropdown />
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9", // nền tổng thể nhẹ nhàng
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
    color: "#333",
  },
  dropdownContainer: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    backgroundColor: "#fff",
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2, // cho Android có shadow
  },
});
