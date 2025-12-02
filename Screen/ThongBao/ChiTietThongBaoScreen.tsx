import React, { useState, useEffect } from "react";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  StatusBar,
} from "react-native";
import { ThongBaoStackParamList } from "../../Types/NavigationTypes";
import { ChiTietThongBaoHandle } from "../../services/thongbao";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

export type ChiTietThongBaoRouteProp = RouteProp<
  ThongBaoStackParamList,
  "chiTietThongBao"
>;

const ThongBaoChiTietScreen: React.FC = () => {
  const route = useRoute<ChiTietThongBaoRouteProp>();
  const navigation = useNavigation();
  const { id } = route.params;

  const [tieude, setTieuDe] = useState("");
  const [noidung, setNoiDung] = useState("");
  const [ngaytao, setNgayTao] = useState("");
  const [hinhanh, setHinhAnh] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await ChiTietThongBaoHandle(id);
        if (data?.statusCode === 200) {
          setTieuDe(data.data.tieuDe);
          setNoiDung(data.data.noiDung);
          setNgayTao(data.data.ngayTao);
          setHinhAnh(data.data.hinhAnh);
        }
      } catch (error) {
        console.log("Lỗi khi load chi tiết thông báo:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const formatDate = (d: string) => {
    const iso = d.includes("T") ? d : d.replace(" ", "T");
    const dateObj = new Date(iso);
    if (isNaN(dateObj.getTime())) return d;
    return dateObj.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4c669f" />
      </View>
    );
  }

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
            <Text style={styles.headerTitle}>Chi tiết thông báo</Text>
            <View style={{ width: 24 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          {/* Tiêu đề */}
          <Text style={styles.title}>{tieude || "Không có tiêu đề"}</Text>

          {/* Ngày tạo */}
          {ngaytao ? (
            <View style={styles.dateRow}>
              <Ionicons name="time-outline" size={14} color="#666" />
              <Text style={styles.date}>{formatDate(ngaytao)}</Text>
            </View>
          ) : null}

          {/* Ảnh */}
          {hinhanh ? (
            <Image
              source={{ uri: hinhanh }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : null}

          {/* Nội dung */}
          <Text style={styles.content}>{noidung || "Không có nội dung"}</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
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
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  scrollContent: {
    padding: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    gap: 5,
  },
  date: {
    fontSize: 14,
    color: "#666",
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 20,
    backgroundColor: "#f1f3f5",
  },
  content: {
    fontSize: 16,
    lineHeight: 26,
    color: "#444",
    textAlign: "justify",
  },
});

export default ThongBaoChiTietScreen;
