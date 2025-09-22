import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

const Dropdown = () => {
  const [selectedValue, setSelectedValue] = useState("");

  // JSON dữ liệu
  const data = [
    { id: 1, name: "Hà Nội" },
    { id: 2, name: "Hồ Chí Minh" },
    { id: 3, name: "Đà Nẵng" },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Chọn Thành Phố</Text>
      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={selectedValue}
          onValueChange={(value) => setSelectedValue(value)}
          style={styles.picker}
          dropdownIconColor="#5DB4FF" // Đổi màu icon mũi tên (Android)
          mode="dropdown" // Hiển thị dạng dropdown thay vì dialog (Android)
        >
          <Picker.Item label="-- Chọn --" value="" color="gray" />
          {data.map((item) => (
            <Picker.Item key={item.id} label={item.name} value={item.id} />
          ))}
        </Picker>
      </View>
      <Text style={styles.result}>Bạn chọn: {selectedValue}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 6,
    fontWeight: "600",
    color: "#333",
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    overflow: "hidden", // bo tròn cho Android
    backgroundColor: "#fff",
    marginBottom: 15,
  },
  picker: {
    height: 50,
    width: "100%",
    color: "#000", // màu chữ
  },
  result: {
    fontSize: 16,
    color: "#555",
    marginTop: 5,
  },
});

export default Dropdown;
