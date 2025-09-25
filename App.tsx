import * as Battery from "expo-battery";
import React, { useEffect, useState } from "react";
import { Alert, StatusBar, StyleSheet, Text, View } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import StackScreen from "./Screen/StackScreen";

export default function App() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);

  useEffect(() => {
    // Lắng nghe mạng
    const unsubscribeNet = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });

    // Lấy % pin
    const checkBattery = async () => {
      const level = await Battery.getBatteryLevelAsync(); // 0 -> 1
      setBatteryLevel(level);
      if (level <= 0.15) {
        Alert.alert("⚡ Pin yếu", `Pin chỉ còn ${(level * 100).toFixed(0)}%`);
      }
    };
    checkBattery();
    const interval = setInterval(checkBattery, 60000);

    return () => {
      unsubscribeNet();
      clearInterval(interval);
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.status}>
        {isConnected === null
          ? "Đang kiểm tra kết nối..."
          : isConnected
          ? "🟢 Online"
          : "🔴 Offline"}
      </Text>

      <Text style={styles.status}>
        {batteryLevel === null
          ? "Đang kiểm tra pin..."
          : `🔋 Pin: ${(batteryLevel * 100).toFixed(0)}%`}
      </Text>

      <View style={{ flex: 1, width: "100%" }}>
        <StackScreen />
      </View>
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
