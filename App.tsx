import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import BaiTap1 from "./Screens/baiTap1Screen";
export default function App() {
  return (
    <View style={styles.container}>
      <BaiTap1></BaiTap1>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
