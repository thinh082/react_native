import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../Type/TypeNavigate";
import { useNavigation } from "@react-navigation/native";

type MainNavProp = NativeStackNavigationProp<RootStackParamList>;

export default function Main() {
  const navigate = useNavigation<MainNavProp>();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>TeoApp</Text>

      <TouchableOpacity
        style={[styles.button, styles.helloBtn]}
        onPress={() => navigate.navigate("HelloWorld")}
      >
        <Text style={styles.btnText}>Hello World</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.registerBtn]}
        onPress={() => navigate.navigate("Register")}
      >
        <Text style={styles.btnText}>Register</Text>
      </TouchableOpacity>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 40,
    color: "#333",
  },
  button: {
    width: "80%",
    paddingVertical: 15,
    borderRadius: 12,
    marginVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3, // đổ bóng Android
    shadowColor: "#000", // đổ bóng iOS
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  helloBtn: {
    backgroundColor: "#4CAF50",
  },
  registerBtn: {
    backgroundColor: "#2196F3",
  },
  btnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});
