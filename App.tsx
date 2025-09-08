import { StatusBar } from "expo-status-bar";
import { StyleSheet, View,Button } from "react-native";

export default function App() {
  return (
    <View>
      <Button title="Nút" color="blue" onPress={()=>alert("Đã ấn vào button")} disabled={false}></Button>
      <Button title="Nút đã bị ẩn" color="blue" disabled={true}></Button>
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
