import { View, Text, Image, StyleSheet } from "react-native";

export default function Splash() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/chimcanhcut.png")}
        style={styles.image}
      />
      <Text style={styles.title}>Animal sound</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "blue",
  },
  image: { width: 120, height: 120 },
  title: { color: "#fff", fontSize: 24, marginTop: 10 },
});
