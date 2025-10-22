import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Dimensions,
} from "react-native";
import {
  LayDanhSachDichVuHandle,
  DichVu,
  VeMayBay,
  Hotel,
} from "../../services/dichvu";

const { width } = Dimensions.get("window");
const CARD_WIDTH = Math.round(width * 0.72);
const HOTEL_PLACEHOLDER = "https://via.placeholder.com/600x360?text=No+Image";
const PLANE_PLACEHOLDER = "https://hoanghamobile.com/tin-tuc/wp-content/uploads/2024/06/hinh-anh-may-bay-13.jpg";

export default function DichVuScreen() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DichVu | null>(null);
  const [filter, setFilter] = useState<"all" | "veMayBay" | "hotel">("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resp = await LayDanhSachDichVuHandle();
        console.log("API Response:", JSON.stringify(resp, null, 2));
        console.log("Data:", resp.data);
        console.log("VeMayBay:", resp.data?.veMayBay);
        console.log("Hotel:", resp.data?.hotel);
        setData(resp.data);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatDate = (val?: string | number) => {
    if (!val && val !== 0) return "-";
    const d = typeof val === "number" ? new Date(val) : new Date(val as string);
    if (isNaN(d.getTime())) return String(val);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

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

  const showVe = data.veMayBay && data.veMayBay.length > 0;
  const showHotel = data.hotel && data.hotel.length > 0;

  const renderVe = ({ item }: { item: VeMayBay }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.8}>
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: PLANE_PLACEHOLDER }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>
            {item.loaiDichVu}
          </Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>Mã vé: {item.id}</Text>
        <Text style={styles.muted}>Ngày đặt: {formatDate(item.ngayDat)}</Text>
        {item.diemDi && item.diemDen ? (
          <Text style={styles.muted}>
            {item.diemDi} → {item.diemDen}
          </Text>
        ) : (
          <Text style={styles.muted}>Thông tin chuyến bay chưa cập nhật</Text>
        )}
        {item.thoiGianBatDau && item.thoiGianKetThuc ? (
          <Text style={styles.muted}>
            {formatDate(item.thoiGianBatDau)} - {formatDate(item.thoiGianKetThuc)}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );

  const renderHotel = ({ item }: { item: Hotel }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.85}>
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: (item as any).hinh || HOTEL_PLACEHOLDER }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={[styles.priceBadge, { backgroundColor: "#1e90ff" }]}>
          <Text style={styles.priceText}>
            {Number(item.gia).toLocaleString()} ₫
          </Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{item.tenPhong}</Text>
        <Text style={styles.muted}>Ngày đặt: {formatDate(item.ngayDat)}</Text>
        <Text style={styles.muted}>Giường: {item.soGiuong}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dịch vụ bạn đã dùng</Text>

      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterBtn, filter === "all" && styles.active]}
          onPress={() => setFilter("all")}
        >
          <Text>Tất cả</Text>
        </TouchableOpacity>
        {showVe && (
          <TouchableOpacity
            style={[styles.filterBtn, filter === "veMayBay" && styles.active]}
            onPress={() => setFilter("veMayBay")}
          >
            <Text>Vé máy bay</Text>
          </TouchableOpacity>
        )}
        {showHotel && (
          <TouchableOpacity
            style={[styles.filterBtn, filter === "hotel" && styles.active]}
            onPress={() => setFilter("hotel")}
          >
            <Text>Khách sạn</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Vé máy bay */}
      {(filter === "all" || filter === "veMayBay") && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Vé máy bay</Text>
          {showVe ? (
            <FlatList
              data={data.veMayBay}
              keyExtractor={(item: VeMayBay) => String(item.id)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              renderItem={renderVe}
            />
          ) : (
            <Text style={styles.emptyText}>Bạn chưa có vé máy bay</Text>
          )}
        </View>
      )}

      {/* Hotel */}
      {(filter === "all" || filter === "hotel") && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Khách sạn</Text>
          {showHotel ? (
            <FlatList
              data={data.hotel}
              keyExtractor={(item: Hotel) => String(item.id)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              renderItem={renderHotel}
            />
          ) : (
            <Text style={styles.emptyText}>Bạn chưa đặt khách sạn</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 12 },
  filterRow: { flexDirection: "row", marginBottom: 12 },
  filterBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: "#fff",
  },
  active: { backgroundColor: "#f0f0f0" },
  block: { marginBottom: 18 },
  blockTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  listContent: { paddingLeft: 6, paddingRight: 12 },
  card: {
    width: CARD_WIDTH,
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 12,
    backgroundColor: "#fff",
    // shadow (iOS)
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    // elevation (Android)
    elevation: 3,
  },
  imageWrap: { width: "100%", height: 140, backgroundColor: "#eee" },
  image: { width: "100%", height: "100%" },
  priceBadge: {
    position: "absolute",
    right: 8,
    top: 8,
    backgroundColor: "#ff5a5f",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    elevation: 2,
  },
  priceText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  typeBadge: {
    position: "absolute",
    left: 8,
    top: 8,
    backgroundColor: "#4CAF50",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    elevation: 2,
  },
  typeText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  cardBody: { padding: 12 },
  cardTitle: { fontSize: 15, fontWeight: "700", marginBottom: 6 },
  muted: { color: "#666", fontSize: 13, marginBottom: 4 },
  emptyText: { color: "#888", fontStyle: "italic" },
});
