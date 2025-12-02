import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Animated,
  StatusBar,
  Platform,
} from "react-native";
import { GetThanhToan, ThanhToanModel } from "../../services/thanhtoan";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const ThongTinThanhToanScreen = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ThanhToanModel[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("Tất cả");

  // 👇 Fade-in toàn bộ danh sách
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await GetThanhToan();
      if (res.statusCode === 200) setData(res.data);
      else setError(res.message);
    } catch (err: any) {
      setError("Không thể tải dữ liệu thanh toán.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [data, filter]);

  const filteredData =
    filter === "Tất cả" ? data : data.filter((x) => x.trangThai === filter);

  const renderItem = ({ item }: { item: ThanhToanModel }) => (
    <TouchableOpacity activeOpacity={0.9} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.idContainer}>
          <Ionicons name="receipt-outline" size={18} color="#4c669f" />
          <Text style={styles.idText}>#{item.maThanhToan}</Text>
        </View>
        <View
          style={[
            styles.badge,
            {
              backgroundColor:
                item.trangThai === "Đã thanh toán" ? "#d1fae5" : "#fee2e2",
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              {
                color:
                  item.trangThai === "Đã thanh toán" ? "#059669" : "#dc2626",
              },
            ]}
          >
            {item.trangThai}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.cardBody}>
        <View style={styles.row}>
          <Text style={styles.label}>Số tiền</Text>
          <Text style={styles.money}>
            {item.soTien.toLocaleString("vi-VN")} VND
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Ngày thanh toán</Text>
          <Text style={styles.value}>
            {new Date(item.ngayThanhToan).toLocaleDateString("vi-VN")}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Dịch vụ</Text>
          <Text style={styles.value}>{item.loaiDichVu}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Phương thức</Text>
          <View style={styles.methodContainer}>
            <Ionicons
              name={
                item.phuongThucThanhToan === "Chuyển Khoản"
                  ? "card-outline"
                  : "cash-outline"
              }
              size={14}
              color="#64748b"
              style={{ marginRight: 4 }}
            />
            <Text style={styles.value}>{item.phuongThucThanhToan}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header Gradient */}
      <View style={styles.headerContainer}>
        <LinearGradient
          colors={["#4c669f", "#3b5998", "#192f6a"]}
          style={styles.headerGradient}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Lịch sử thanh toán</Text>
            <View style={{ width: 24 }} />
          </View>
        </LinearGradient>
      </View>

      <View style={styles.contentContainer}>
        {/* Bộ lọc trạng thái */}
        <View style={styles.filterContainer}>
          <FlatList
            horizontal
            data={["Tất cả", "Đã thanh toán", "Đang chờ thanh toán"]}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 4 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  filter === item && styles.filterButtonActive,
                ]}
                onPress={() => setFilter(item)}
              >
                <Text
                  style={[
                    styles.filterText,
                    filter === item && styles.filterTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#4c669f" />
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchData}>
              <Text style={styles.retryText}>Thử lại</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
            <FlatList
              data={filteredData}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderItem}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <View style={styles.emptyIconBg}>
                    <Ionicons name="receipt-outline" size={40} color="#94a3b8" />
                  </View>
                  <Text style={styles.emptyText}>Không có lịch sử thanh toán</Text>
                </View>
              }
            />
          </Animated.View>
        )}
      </View>
    </View>
  );
};

export default ThongTinThanhToanScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  headerContainer: {
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: "hidden",
    backgroundColor: "#fff",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 10,
  },
  headerGradient: {
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight! + 10 : 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  contentContainer: {
    flex: 1,
    paddingTop: 15,
  },
  filterContainer: {
    marginBottom: 15,
    paddingHorizontal: 16,
    height: 40,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#fff",
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  filterButtonActive: {
    backgroundColor: "#4c669f",
    borderColor: "#4c669f",
  },
  filterText: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
  },
  filterTextActive: {
    color: "#fff",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
  },
  idContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  idText: {
    fontWeight: "bold",
    fontSize: 15,
    color: "#333",
    marginLeft: 8,
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginHorizontal: 16,
  },
  cardBody: {
    padding: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    color: "#64748b",
  },
  value: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  money: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#10b981",
  },
  methodContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "#ef4444",
    marginTop: 10,
    textAlign: "center",
    marginBottom: 15,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#4c669f",
    borderRadius: 8,
  },
  retryText: {
    color: "#fff",
    fontWeight: "bold",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 50,
  },
  emptyIconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 16,
    color: "#64748b",
  },
});
