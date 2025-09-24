import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View, Button } from "react-native";
import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  const handleIncrease = () => {
    console.log("Count trước khi tăng:", count); // <-- đặt breakpoint ở đây
    setCount(count + 1);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Test Debug Expo Go</Text>
      <Text style={styles.count}>Count: {count}</Text>
      <Button title="Tăng Count" onPress={handleIncrease} />
      <StatusBar style="auto" />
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
  title: {
    fontSize: 20,
    marginBottom: 10,
  },
  count: {
    fontSize: 18,
    marginBottom: 20,
  },
});
