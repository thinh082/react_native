import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import {
  LayDanhSachDichVuHandle,
  DichVu,
  VeMayBay,
  Hotel,
} from "../../services/dichvu";

export default function DichVuScreen() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DichVu | null>(null);
  const [filter, setFilter] = useState<"all" | "veMayBay" | "hotel">("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resp = await LayDanhSachDichVuHandle();
        setData(resp.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.center}>
        <Text>Không có dữ liệu</Text>
      </View>
    );
  }

  const showVe = data.VeMayBay && data.VeMayBay.length > 0;
  const showHotel = data.Hotel && data.Hotel.length > 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dịch vụ bạn đã dùng</Text>

      {/* Bộ lọc */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterBtn, filter === "all" && styles.active]}
          onPress={() => setFilter("all")}
        >
          <Text>Tất cả</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterBtn, filter === "veMayBay" && styles.active]}
          onPress={() => setFilter("veMayBay")}
        >
          <Text>Vé máy bay</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterBtn, filter === "hotel" && styles.active]}
          onPress={() => setFilter("hotel")}
        >
          <Text>Hotel</Text>
        </TouchableOpacity>
      </View>

      {/* Vé máy bay */}
      {(filter === "all" || filter === "veMayBay") && showVe && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Vé máy bay</Text>
          <FlatList
            data={data.VeMayBay}
            keyExtractor={(item: VeMayBay) => item.Id.toString()}
            horizontal
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text>Mã vé: {item.Id}</Text>
                <Text>Ngày đặt: {item.NgayDat}</Text>
                <Text>Giá: {item.Gia.toLocaleString()} VND</Text>
              </View>
            )}
          />
        </View>
      )}

      {/* Hotel */}
      {(filter === "all" || filter === "hotel") && showHotel && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Khách sạn</Text>
          <FlatList
            data={data.Hotel}
            keyExtractor={(item: Hotel) => item.Id.toString()}
            horizontal
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text>{item.TenPhong}</Text>
                <Text>Ngày đặt: {item.NgayDat}</Text>
                <Text>Giá: {item.Gia.toLocaleString()} VND</Text>
                <Text>Giường: {item.SoGiuong}</Text>
              </View>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  filterRow: { flexDirection: "row", marginBottom: 16 },
  filterBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginRight: 8,
  },
  active: { backgroundColor: "#ddd" },
  block: { marginBottom: 20 },
  blockTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  card: {
    width: 200,
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: "#f9f9f9",
  },
});
