import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { AdminStackParamList } from "../../Types/NavigationTypes";

type AdminNavProp = NativeStackNavigationProp<AdminStackParamList, "AdminHome">;

const AdminScreen: React.FC = () => {
  const navigation = useNavigation<AdminNavProp>();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quản trị hệ thống</Text>

      <TouchableOpacity
        style={[styles.card, styles.discount]}
        onPress={() => navigation.navigate("QuanLyPhieuGiamGia")}
      >
        <Text style={styles.cardTitle}>Quản lý phiếu giảm giá</Text>
        <Text style={styles.cardDesc}>Tạo/sửa/xem danh sách phiếu</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.card, styles.qr]}
        onPress={() => navigation.navigate("QRScanner")}
      >
        <Text style={styles.cardTitle}>Quét QR vé máy bay</Text>
        <Text style={styles.cardDesc}>Check-in nhanh bằng mã QR</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AdminScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
    color: "#1f2937",
  },
  card: {
    padding: 18,
    borderRadius: 12,
    marginBottom: 14,
  },
  discount: {
    backgroundColor: "#F0F9FF",
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },
  qr: {
    backgroundColor: "#F5F3FF",
    borderWidth: 1,
    borderColor: "#DDD6FE",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  cardDesc: {
    marginTop: 6,
    fontSize: 14,
    color: "#4B5563",
  },
});


