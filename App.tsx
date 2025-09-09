import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import MyFunctionComponent from "./Component/MyFunctionComponent";
export default function App() {
  return <MyFunctionComponent></MyFunctionComponent>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
