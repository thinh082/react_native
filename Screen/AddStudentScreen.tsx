import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

export default function AddStudentScreen() {
  const [mssv, setMssv] = useState("");
  const [ten, setTen] = useState("");
  const [soDienThoai, setSoDienThoai] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!mssv.trim() || !ten.trim() || !soDienThoai.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://10.0.2.2:5231/api/Mobile/ThemLabIII", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: 0,
          mssv,
          ten,
          soDienThoai,
        }),
      });

      if (res.ok) {
        Alert.alert("✅ Thành công", "Thêm sinh viên thành công!");
        setMssv("");
        setTen("");
        setSoDienThoai("");
      } else {
        const text = await res.text();
        Alert.alert("❌ Lỗi", text || "Không thể thêm sinh viên");
      }
    } catch (err) {
      Alert.alert("❌ Lỗi", "Không kết nối được tới server");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Text style={styles.header}>Thêm sinh viên</Text>

        <TextInput
          style={styles.input}
          placeholder="MSSV"
          value={mssv}
          onChangeText={setMssv}
        />
        <TextInput
          style={styles.input}
          placeholder="Họ và tên"
          value={ten}
          onChangeText={setTen}
        />
        <TextInput
          style={styles.input}
          placeholder="Số điện thoại"
          keyboardType="phone-pad"
          value={soDienThoai}
          onChangeText={setSoDienThoai}
        />

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={handleAdd}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Đang thêm..." : "➕ Thêm"}
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F5F9",
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  header: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 24,
    color: "#1A1A1A",
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  button: {
    backgroundColor: "#2D9CDB",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});
