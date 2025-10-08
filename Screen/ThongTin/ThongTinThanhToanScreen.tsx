import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { GetThanhToan, ThanhToanModel } from "../../services/thanhtoan";

const ThongTinThanhToanScreen = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ThanhToanModel[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await GetThanhToan();
      if (res.statusCode === 200) {
        setData(res.data);
      } else {
        setError(res.message);
      }
    } catch (err: any) {
      setError("Không thể tải dữ liệu thanh toán.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const renderItem = ({ item }: { item: ThanhToanModel }) => (
    <View style={styles.card}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={styles.idText}>#{item.maThanhToan}</Text>
        <View
          style={[
            styles.badge,
            {
              backgroundColor:
                item.trangThai === "Đã thanh toán" ? "#28a745" : "#dc3545",
            },
          ]}
        >
          <Text style={styles.badgeText}>{item.trangThai}</Text>
        </View>
      </View>

      <Text style={styles.money}>{item.soTien.toLocaleString()} VND</Text>

      <Text style={styles.info}>
        Ngày:{" "}
        <Text style={styles.value}>
          {new Date(item.ngayThanhToan).toLocaleDateString("vi-VN")}
        </Text>
      </Text>
      <Text style={styles.info}>
        Dịch vụ: <Text style={styles.value}>{item.loaiDichVu}</Text>
      </Text>
      <Text style={styles.info}>
        Phương thức:{" "}
        <Text style={styles.value}>{item.phuongThucThanhToan}</Text>
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>📑 Lịch sử thanh toán</Text>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Không có lịch sử thanh toán</Text>
        }
        contentContainerStyle={data.length === 0 ? styles.center : undefined}
      />
    </SafeAreaView>
  );
};

export default ThongTinThanhToanScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f2f5",
    padding: 15,
  },
  header: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  idText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#007AFF",
  },
  money: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#28a745",
    marginVertical: 8,
  },
  info: {
    fontSize: 14,
    color: "#555",
    marginTop: 3,
  },
  value: {
    fontWeight: "600",
    color: "#000",
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#888",
  },
});
