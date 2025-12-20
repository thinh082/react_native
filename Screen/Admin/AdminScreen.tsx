import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { AdminStackParamList } from "../../Types/NavigationTypes";

type AdminNavProp = NativeStackNavigationProp<AdminStackParamList, "AdminHome">;

const AdminScreen: React.FC = () => {
  const navigation = useNavigation<AdminNavProp>();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerIconContainer}>
            <Ionicons name="shield-checkmark" size={28} color="#3b82f6" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Quản trị hệ thống</Text>
            <Text style={styles.headerSubtitle}>Bảng điều khiển quản lý</Text>
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Cards Grid */}
        <View style={styles.cardsContainer}>
          <TouchableOpacity
            style={[styles.card, styles.cardDiscount]}
            onPress={() => navigation.navigate("QuanLyPhieuGiamGia")}
            activeOpacity={0.8}
          >
            <View style={[styles.cardIconContainer, { backgroundColor: "#DBEAFE" }]}>
              <Ionicons name="ticket" size={24} color="#2563eb" />
            </View>
            <Text style={styles.cardTitle}>Quản lý phiếu giảm giá</Text>
            <Text style={styles.cardDesc}>Tạo/sửa/xem danh sách phiếu</Text>
            <View style={styles.cardArrow}>
              <Ionicons name="chevron-forward" size={20} color="#2563eb" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, styles.cardQR]}
            onPress={() => navigation.navigate("QRScanner")}
            activeOpacity={0.8}
          >
            <View style={[styles.cardIconContainer, { backgroundColor: "#EDE9FE" }]}>
              <Ionicons name="qr-code" size={24} color="#7c3aed" />
            </View>
            <Text style={styles.cardTitle}>Quét QR vé máy bay</Text>
            <Text style={styles.cardDesc}>Check-in nhanh bằng mã QR</Text>
            <View style={styles.cardArrow}>
              <Ionicons name="chevron-forward" size={20} color="#7c3aed" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, styles.cardQR]}
            onPress={() => navigation.navigate("QuanLyDoanhThu")}
            activeOpacity={0.8}
          >
            <View style={[styles.cardIconContainer, { backgroundColor: "#EDE9FE" }]}>
              <Ionicons name="qr-code" size={24} color="#7c3aed" />
            </View>
            <Text style={styles.cardTitle}>Quản lý doanh thu</Text>
            <Text style={styles.cardDesc}>Ngày/Tháng/Năm</Text>
            <View style={styles.cardArrow}>
              <Ionicons name="chevron-forward" size={20} color="#7c3aed" />
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.card, styles.cardAccount]}
            onPress={() => navigation.navigate("QuanLyNguoiDung")}
            activeOpacity={0.8}
          >
            <View style={[styles.cardIconContainer, { backgroundColor: "#FEF3C7" }]}>
              <Ionicons name="people" size={24} color="#d97706" />
            </View>
            <Text style={styles.cardTitle}>Quản lý Người Dùng</Text>
            <Text style={styles.cardDesc}>Tạo/sửa/xem danh sách người dùng</Text>
            <View style={styles.cardArrow}>
              <Ionicons name="chevron-forward" size={20} color="#d97706" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, styles.cardFlight]}
            onPress={() => navigation.navigate("QuanLyChuyenBay")}
            activeOpacity={0.8}
          >
            <View style={[styles.cardIconContainer, { backgroundColor: "#DCFCE7" }]}>
              <Ionicons name="airplane" size={24} color="#16a34a" />
            </View>
            <Text style={styles.cardTitle}>Quản lý chuyến Bay</Text>
            <Text style={styles.cardDesc}>Tạo/sửa/xem danh chuyển bay</Text>
            <View style={styles.cardArrow}>
              <Ionicons name="chevron-forward" size={20} color="#16a34a" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, styles.cardAmenity]}
            onPress={() => navigation.navigate("QuanLyPhieuGiamGia")}
            activeOpacity={0.8}
          >
            <View style={[styles.cardIconContainer, { backgroundColor: "#FCE7F3" }]}>
              <Ionicons name="star" size={24} color="#db2777" />
            </View>
            <Text style={styles.cardTitle}>Quản lý Tiện Nghi</Text>
            <Text style={styles.cardDesc}>Tạo/sửa/xem danh Tiện nghi</Text>
            <View style={styles.cardArrow}>
              <Ionicons name="chevron-forward" size={20} color="#db2777" />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default AdminScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    backgroundColor: "#fff",
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#6b7280",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  cardsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "space-between",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 0,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    position: "relative",
    overflow: "hidden",
    width: "48%",
    minWidth: 260,
  },
  cardDiscount: {
    borderLeftWidth: 4,
    borderLeftColor: "#2563eb",
  },
  cardQR: {
    borderLeftWidth: 4,
    borderLeftColor: "#7c3aed",
  },
  cardAccount: {
    borderLeftWidth: 4,
    borderLeftColor: "#d97706",
  },
  cardFlight: {
    borderLeftWidth: 4,
    borderLeftColor: "#16a34a",
  },
  cardAmenity: {
    borderLeftWidth: 4,
    borderLeftColor: "#db2777",
  },
  cardIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 14,
    color: "#6b7280",
    lineHeight: 20,
    marginBottom: 12,
  },
  cardArrow: {
    position: "absolute",
    right: 20,
    top: 20,
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
  },
});


