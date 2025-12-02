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
  Platform,
  StatusBar,
} from "react-native";
import {
  LayDanhSachDichVuHandle,
  DichVu,
  VeMayBay,
  Hotel,
} from "../../services/dichvu";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ProfileStackParamList } from "../../Types/NavigationTypes";
import { formatTimeByAirport } from "../../utils/timezoneConverter";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

type NavigationProp = NativeStackNavigationProp<ProfileStackParamList>;

const { width } = Dimensions.get("window");
const CARD_WIDTH = Math.round(width * 0.8); // Increased width for better visibility
const HOTEL_PLACEHOLDER = "https://via.placeholder.com/600x360?text=No+Image";
const PLANE_PLACEHOLDER = "https://hoanghamobile.com/tin-tuc/wp-content/uploads/2024/06/hinh-anh-may-bay-13.jpg";

export default function DichVuScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DichVu | null>(null);
  const [filter, setFilter] = useState<"all" | "veMayBay" | "hotel">("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resp = await LayDanhSachDichVuHandle();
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

  const formatDateTimeByAirport = (utcDateTimeString: string | null, maSanBay: string | null) => {
    if (!utcDateTimeString || !maSanBay) return "-";
    try {
      const date = new Date(utcDateTimeString);
      if (isNaN(date.getTime())) return "-";

      const dd = String(date.getUTCDate()).padStart(2, "0");
      const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
      const yyyy = date.getUTCFullYear();
      const dateStr = `${dd}/${mm}/${yyyy}`;

      const timeStr = formatTimeByAirport(utcDateTimeString, maSanBay);

      return `${timeStr}, ${dateStr}`;
    } catch (error) {
      return "-";
    }
  };

  const getStatusColor = (trangThai?: string | null): string => {
    if (!trangThai) return "#64748b";
    const statusLower = trangThai.toLowerCase().trim();
    if (statusLower.includes("hủy") || statusLower.includes("cancel")) return "#EF4444";
    if (statusLower.includes("đã đặt") || statusLower.includes("booked")) return "#3b82f6";
    if (statusLower.includes("thanh toán") || statusLower.includes("paid")) return "#10B981";
    if (statusLower.includes("xử lý") || statusLower.includes("pending")) return "#F59E0B";
    return "#64748b";
  };

  const renderVe = ({ item }: { item: VeMayBay }) => {
    const handlePress = () => {
      navigation.navigate("ChiTietDichVu", {
        idDichVu: item.id,
        loaiDichVu: 1,
      });
    };

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.9}
        onPress={handlePress}
      >
        <View style={styles.imageWrap}>
          <Image
            source={{ uri: PLANE_PLACEHOLDER }}
            style={styles.image}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.imageOverlay}
          />
          <View style={styles.typeBadge}>
            <Ionicons name="airplane" size={12} color="#fff" style={{ marginRight: 4 }} />
            <Text style={styles.typeText}>{item.loaiDichVu}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.trangThai) }]}>
            <Text style={styles.statusText}>{item.trangThai}</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.routeContainer}>
            <Text style={styles.airportCode}>{item.diemDi}</Text>
            <Ionicons name="airplane" size={16} color="#4c669f" style={{ marginHorizontal: 8 }} />
            <Text style={styles.airportCode}>{item.diemDen}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={14} color="#64748b" />
            <Text style={styles.infoText}>
              {item.thoiGianBatDau && item.diemDi ? formatDateTimeByAirport(item.thoiGianBatDau, item.diemDi) : "-"}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="barcode-outline" size={14} color="#64748b" />
            <Text style={styles.infoText}>Mã vé: {item.id}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHotel = ({ item }: { item: Hotel }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.9}>
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: (item as any).hinh || HOTEL_PLACEHOLDER }}
          style={styles.image}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={styles.imageOverlay}
        />
        <View style={[styles.typeBadge, { backgroundColor: "#f97316" }]}>
          <Ionicons name="bed" size={12} color="#fff" style={{ marginRight: 4 }} />
          <Text style={styles.typeText}>Khách sạn</Text>
        </View>
        <View style={styles.priceBadge}>
          <Text style={styles.priceText}>
            {Number(item.gia).toLocaleString()} ₫
          </Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.tenPhong}</Text>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={14} color="#64748b" />
          <Text style={styles.infoText}>Ngày đặt: {formatDate(item.ngayDat)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="bed-outline" size={14} color="#64748b" />
          <Text style={styles.infoText}>Giường: {item.soGiuong}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4c669f" />
      </View>
    );
  }

  const showVe = data?.veMayBay && data.veMayBay.length > 0;
  const showHotel = data?.hotel && data.hotel.length > 0;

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
            <Text style={styles.headerTitle}>Dịch vụ của bạn</Text>
            <View style={{ width: 24 }} />
          </View>
        </LinearGradient>
      </View>

      <View style={styles.contentContainer}>
        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterTab, filter === "all" && styles.filterTabActive]}
            onPress={() => setFilter("all")}
          >
            <Text style={[styles.filterText, filter === "all" && styles.filterTextActive]}>Tất cả</Text>
          </TouchableOpacity>
          {showVe && (
            <TouchableOpacity
              style={[styles.filterTab, filter === "veMayBay" && styles.filterTabActive]}
              onPress={() => setFilter("veMayBay")}
            >
              <Text style={[styles.filterText, filter === "veMayBay" && styles.filterTextActive]}>Vé máy bay</Text>
            </TouchableOpacity>
          )}
          {showHotel && (
            <TouchableOpacity
              style={[styles.filterTab, filter === "hotel" && styles.filterTabActive]}
              onPress={() => setFilter("hotel")}
            >
              <Text style={[styles.filterText, filter === "hotel" && styles.filterTextActive]}>Khách sạn</Text>
            </TouchableOpacity>
          )}
        </View>

        {(!data || (!showVe && !showHotel)) ? (
          <View style={styles.center}>
            <Ionicons name="folder-open-outline" size={60} color="#cbd5e1" />
            <Text style={styles.emptyText}>Bạn chưa sử dụng dịch vụ nào</Text>
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            {/* Vé máy bay */}
            {(filter === "all" || filter === "veMayBay") && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Vé máy bay</Text>
                  {showVe && <Ionicons name="airplane-outline" size={20} color="#4c669f" />}
                </View>
                {showVe ? (
                  <FlatList
                    data={data.veMayBay}
                    keyExtractor={(item) => String(item.id)}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    renderItem={renderVe}
                  />
                ) : (
                  <Text style={styles.emptySectionText}>Chưa có vé máy bay</Text>
                )}
              </View>
            )}

            {/* Hotel */}
            {(filter === "all" || filter === "hotel") && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Khách sạn</Text>
                  {showHotel && <Ionicons name="bed-outline" size={20} color="#f97316" />}
                </View>
                {showHotel ? (
                  <FlatList
                    data={data.hotel}
                    keyExtractor={(item) => String(item.id)}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    renderItem={renderHotel}
                  />
                ) : (
                  <Text style={styles.emptySectionText}>Chưa đặt khách sạn</Text>
                )}
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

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
    paddingTop: 20,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "#fff",
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  filterTabActive: {
    backgroundColor: "#4c669f",
    borderColor: "#4c669f",
  },
  filterText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "600",
  },
  filterTextActive: {
    color: "#fff",
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 16,
    backgroundColor: "#fff",
    marginRight: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    overflow: "hidden",
  },
  imageWrap: {
    width: "100%",
    height: 150,
    backgroundColor: "#eee",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  typeBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  typeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  statusBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  statusText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  priceBadge: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "#10b981",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  priceText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  cardBody: {
    padding: 16,
  },
  routeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  airportCode: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  infoText: {
    fontSize: 13,
    color: "#64748b",
    marginLeft: 6,
  },
  emptyText: {
    fontSize: 16,
    color: "#94a3b8",
    marginTop: 10,
  },
  emptySectionText: {
    fontSize: 14,
    color: "#94a3b8",
    paddingHorizontal: 20,
    fontStyle: "italic",
  },
});
