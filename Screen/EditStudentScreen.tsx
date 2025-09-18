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

export default function EditStudent() {
  const [id, setId] = useState(""); // ID cần sửa
  const [mssv, setMssv] = useState("");
  const [ten, setTen] = useState("");
  const [soDienThoai, setSoDienThoai] = useState("");

  const handleUpdate = async () => {
    if (!id) {
      Alert.alert("⚠️", "Vui lòng nhập ID của sinh viên cần sửa");
      return;
    }

    const body = {
      id: Number(id), // cần convert sang số
      mssv,
      ten,
      soDienThoai,
    };

    try {
      const res = await fetch("http://10.0.2.2:5231/api/Mobile/SuaLabIII", {
        method: "POST", // hoặc POST nếu backend dùng POST
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        Alert.alert("✅ Thành công", "Đã cập nhật sinh viên!");
      } else {
        const errText = await res.text();
        Alert.alert("❌ Lỗi", errText);
      }
    } catch (error) {}
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Sửa thông tin sinh viên</Text>

      <TextInput
        style={styles.input}
        placeholder="ID (bắt buộc)"
        value={id}
        onChangeText={setId}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="MSSV"
        value={mssv}
        onChangeText={setMssv}
      />
      <TextInput
        style={styles.input}
        placeholder="Tên"
        value={ten}
        onChangeText={setTen}
      />
      <TextInput
        style={styles.input}
        placeholder="Số điện thoại"
        value={soDienThoai}
        onChangeText={setSoDienThoai}
        keyboardType="phone-pad"
      />

      <Button title="Lưu thay đổi" onPress={handleUpdate} />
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
