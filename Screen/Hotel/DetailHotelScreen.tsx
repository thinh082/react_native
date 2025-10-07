import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ShowToast } from "../../utils/ToastMessage";
import { DatHotelHandle, GetDetailHotel, middlewareCCCD } from "../../services/detail_hotel";
import { RouteProp, useRoute } from "@react-navigation/native";
import { HotelStackParamList, ProfileStackParamList } from "../../Types/NavigationTypes";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

type NavigationProp = StackNavigationProp<HotelStackParamList, "detail_hotel">;
type ThongTinProp = StackNavigationProp<ProfileStackParamList,"CapNhatThongTin">;
type DetailHotelRoute = RouteProp<HotelStackParamList, "detail_hotel">;

export default function DetailHotelScreen() {
  const route = useRoute<DetailHotelRoute>();
  const navigation = useNavigation<NavigationProp>();
  const thongTinNav = useNavigation<ThongTinProp>();
  const { id } = route.params;

  const [room, setRoom] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    GetDetailHotel(id)
      .then((res) => {
        setRoom(res.data);
      })
      .catch((err) => {
        console.log(err);
        ShowToast(500, "Lỗi tải dữ liệu phòng");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const submitHandle = async (id: number) => {
    const res = await middlewareCCCD();
    console.log(res.statusCode);
    if(res.statusCode ===200 ){
      navigation.navigate("thanhToan", { id });
    }else{
      thongTinNav.navigate('CapNhatThongTin');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="blue" />
      </View>
    );
  }

  if (!room) {
    return (
      <View style={styles.center}>
        <Text>Không tìm thấy thông tin phòng</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.contentContainer}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        <Image
          source={{ uri: room.hinh }}
          style={styles.image}
          resizeMode="cover"
        />

        <View style={styles.content}>
          <Text style={styles.title}>{room.tenPhong}</Text>
          <Text style={styles.price}>{formatPrice(room.gia)} / đêm</Text>

          <Text style={styles.subtitle}>Mô tả</Text>
          <Text style={styles.description}>{room.moTa}</Text>
        </View>
      </ScrollView>

      {/* Nút đặt phòng cố định ở cuối */}
      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.button}
          onPress={() => submitHandle(id)}
        >
          <Ionicons name="bed-outline" size={20} color="#fff" />
          <Text style={styles.buttonText}>Xác Nhận Đặt phòng</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const formatPrice = (p: number): string => {
  return p.toLocaleString("vi-VN") + " đ";
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  contentContainer: {
    flex: 1,
  },
  image: {
    width: "100%",
    height: 260,
    backgroundColor: "#eee",
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 6,
    color: "#222",
  },
  price: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0a8f3f",
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    color: "#444",
    marginBottom: 28,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    backgroundColor: "#fff",
  },
  button: {
    flexDirection: "row",
    backgroundColor: "#007bff",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
