import React, { useState } from "react";
import { View, TextInput, Button, Linking, Alert } from "react-native";

export default function App() {
  const [url, setUrl] = useState("");

  const openUrl = async () => {
    if (!url) {
      Alert.alert("Thông báo", "Vui lòng nhập URL");
      return;
    }

    // kiểm tra url có mở được không
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Lỗi", "Không mở được URL này: " + url);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <TextInput
        placeholder="Nhập URL (ví dụ: https://google.com)"
        value={url}
        onChangeText={setUrl}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          marginBottom: 10,
          borderRadius: 5,
        }}
      />
      <Button title="Mở trình duyệt" onPress={openUrl} />
    </View>
  );
}
