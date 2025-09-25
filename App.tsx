import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import StackScreen from "./Screen/StackScreen";

export default function App() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  useEffect(() => {
    // Lắng nghe thay đổi mạng
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });

    return () => {
      unsubscribe(); // Hủy đăng ký khi unmount
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Hiển thị trạng thái mạng */}
      <Text style={styles.status}>
        {isConnected === null
          ? "Đang kiểm tra kết nối..."
          : isConnected
          ? "🟢 Online"
          : "🔴 Offline"}
      </Text>

      {/* Gọi StackScreen */}
      <View style={{ flex: 1, width: "100%" }}>
        <StackScreen />
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 40,
  },
  status: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    color: "#333",
  },
});
