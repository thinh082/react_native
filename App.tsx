import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import GreetingComponent from "./Component/GreetingComponent";
export default function App() {
  return (
    <View>
      <GreetingComponent ten="Hữu" diachi="Quận 10"></GreetingComponent>
      <GreetingComponent ten="Khôi" diachi=""></GreetingComponent>;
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
