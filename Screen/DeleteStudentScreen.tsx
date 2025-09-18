import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  StyleSheet,
  SafeAreaView,
} from "react-native";

export default function DeleteStudent() {
  const [id, setId] = useState("");

  const handleDelete = async () => {
    if (!id) {
      Alert.alert("⚠️", "Vui lòng nhập ID sinh viên cần xóa");
      return;
    }

    try {
      const res = await fetch(
        `http://10.0.2.2:5231/api/Mobile/XoaLabIII?id=${id}`, // đổi localhost nếu cần
        { method: "POST" } // hoặc GET nếu API bạn khai báo là GET
      );

      if (res.ok) {
        Alert.alert("✅ Thành công", `Đã xóa sinh viên ID: ${id}`);
        setId("");
      } else {
        const errText = await res.text();
        Alert.alert("❌ Lỗi", errText);
      }
    } catch (error) {}
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Xóa sinh viên</Text>

      <TextInput
        style={styles.input}
        placeholder="Nhập ID sinh viên"
        value={id}
        onChangeText={setId}
        keyboardType="numeric"
      />

      <Button title="Xóa" color="red" onPress={handleDelete} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
});
