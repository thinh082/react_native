import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
export default function App() {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.view_red}></View>
        <View style={styles.view_red}></View>
      </View>

      <View style={styles.row}>
        <View style={styles.view_green}></View>
        <View style={styles.view_red}></View>
      </View>

      <View style={styles.row}>
        <View style={styles.view_blue}></View>
        <View style={styles.view_red}></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    backgroundColor: "#f0f0f0",
  },
  row: {
    flex: 1,
    flexDirection: "row",
  },
  view_red: {
    flex: 1,
    backgroundColor: "#d8000c",
  },
  view_green: {
    flex: 1,
    backgroundColor: "green",
  },
  view_blue: {
    flex: 1,
    backgroundColor: "blue",
  },
});
