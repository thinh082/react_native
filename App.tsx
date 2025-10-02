import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import BaiTap1 from "./Screens/baiTap1Screen";
import MyPager from "./Screens/BaiTap4Screen";
export default function App() {
  return (
    <View style={styles.container}>
      <MyPager></MyPager>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
