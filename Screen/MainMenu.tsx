import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function MainMenu({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lab 2 Menu</Text>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => navigation.navigate("Splash")}
      >
        <Text style={styles.btnText}>Bài 1: Splash Screen</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => navigation.navigate("Loading")}
      >
        <Text style={styles.btnText}>Bài 2: Loading Screen</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => navigation.navigate("Profile")}
      >
        <Text style={styles.btnText}>Bài 3: Profile</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 26, marginBottom: 30 },
  btn: {
    padding: 15,
    backgroundColor: "#007AFF",
    borderRadius: 8,
    marginVertical: 10,
    width: "70%",
    alignItems: "center",
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
