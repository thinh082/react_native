import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import IncresementComponent from "./Component/IncresementComponent";
export default function App() {
  return (
    <View style={styles.container}>
      <IncresementComponent></IncresementComponent>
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
