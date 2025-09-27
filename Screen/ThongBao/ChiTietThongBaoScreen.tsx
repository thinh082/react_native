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
} from "react-native";
import { ThongBaoStackParamList } from "../../Types/NavigationTypes";
import { ChiTietThongBaoHandle } from "../../services/thongbao";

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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00bcd4" />
      </View>
    );
  }

  const formatDate = (d: string) => {
    // nếu API trả dạng "2025-09-25 10:30:00"
    const iso = d.includes("T") ? d : d.replace(" ", "T");
    const dateObj = new Date(iso);
    if (isNaN(dateObj.getTime())) return d; // fallback nếu format sai
    return dateObj.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Tiêu đề */}
      <Text style={styles.title}>{tieude || "Không có tiêu đề"}</Text>

      {/* Ngày tạo */}
      {ngaytao ? <Text style={styles.date}>{formatDate(ngaytao)}</Text> : null}

      {/* Ảnh */}
      {hinhanh ? (
        <Image
          source={{ uri: hinhanh }}
          style={styles.image}
          resizeMode="contain"
        />
      ) : null}

      {/* Nội dung */}
      <Text style={styles.content}>{noidung || "Không có nội dung"}</Text>

      {/* Nút hành động */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.buttonText}>Quay về thông báo</Text>
      </TouchableOpacity>
    </ScrollView>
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
    flexGrow: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 24,
    alignItems: "center",
  },
  title: {
    fontSize: 24, // tăng cỡ chữ
    fontWeight: "bold",
    color: "#222", // màu đậm hơn
    marginBottom: 8,
    textAlign: "center",
  },
  date: {
    fontSize: 15,
    color: "#666",
    marginBottom: 20,
    textAlign: "center",
  },
  image: {
    width: "95%",
    aspectRatio: 3 / 4,
    borderRadius: 12,
    marginBottom: 20, // tăng khoảng cách
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    color: "#444",
    textAlign: "center",
    marginBottom: 30, // thêm khoảng trống trước nút
  },
  button: {
    backgroundColor: "#00bcd4",
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default ThongBaoChiTietScreen;
