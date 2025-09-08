import { StatusBar } from "expo-status-bar";
import { Alert, StyleSheet, Text, View, Button, TextInput } from "react-native";
import { login } from "./services/login";
import { use, useState } from "react";
export default function App() {
  const [email, setEmail] = useState("");
  const [matkhau, setMatKhau] = useState("");
  const handleLogin = async () => {
    try {
      if (!email && !matkhau) {
        Alert.alert("Lỗi", "vui lòng nhập đầy đủ thông tin!");
        return;
      }
      const res = await login(email, matkhau);
      Alert.alert(res.message);
    } catch (error: any) {
      Alert.alert("Lỗi hệ thống", error.message);
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Đăng nhập</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Mật khẩu"
        value={matkhau}
        onChangeText={setMatKhau}
        secureTextEntry
      />

      <Button title="Đăng nhập" onPress={handleLogin} />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 24,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
});
