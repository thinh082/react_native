import React from "react";
import { RouteProp, useRoute } from "@react-navigation/native";
import { View, Text, StyleSheet, Image, ScrollView } from "react-native";
import { ThongBaoStackParamList } from "../../Types/NavigationTypes";
export type ChiTietThongBaoRouteProp = RouteProp<
  ThongBaoStackParamList,
  "chiTietThongBao"
>;
const route = useRoute<ChiTietThongBaoRouteProp>();
const fakeThongBao = {
  Id: 1,
  IdTaiKhoan: 11,
  TieuDe: "Đặt khách sạn thành công!",
  NoiDung: "Cảm ơn bạn đã đặt vé bên chúng tôi",
  NgayTao: new Date().toISOString(),
  HinhAnh:
    "data:image/png;base64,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",
};

const ThongBaoChiTietScreen: React.FC = () => {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Tiêu đề */}
      <Text style={styles.title}>{fakeThongBao.TieuDe}</Text>

      {/* Ngày tạo */}
      <Text style={styles.date}>
        {new Date(fakeThongBao.NgayTao).toLocaleString()}
      </Text>

      {/* Ảnh */}
      {fakeThongBao.HinhAnh ? (
        <Image
          source={{ uri: fakeThongBao.HinhAnh }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : null}

      {/* Nội dung */}
      <Text style={styles.content}>{fakeThongBao.NoiDung}</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
    padding: 16,
    justifyContent: "center", // nội dung nằm giữa theo chiều dọc
    alignItems: "center", // căn giữa theo chiều ngang
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
    textAlign: "center",
  },
  date: {
    fontSize: 14,
    color: "#888",
    marginBottom: 16,
    textAlign: "center",
  },
  image: {
    width: "90%",
    height: 220,
    borderRadius: 12,
    marginBottom: 16,
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    color: "#444",
    textAlign: "center", // nội dung căn giữa
    paddingHorizontal: 8,
  },
});

export default ThongBaoChiTietScreen;
