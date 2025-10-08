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
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ShowToast } from "../../utils/ToastMessage";
import {
  DatHotelHandle,
  GetDetailHotel,
  middlewareCCCD,
} from "../../services/detail_hotel";
import { RouteProp, useRoute } from "@react-navigation/native";
import {
  HotelStackParamList,
  ProfileStackParamList,
} from "../../Types/NavigationTypes";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

type NavigationProp = StackNavigationProp<HotelStackParamList, "detail_hotel">;

type DetailHotelRoute = RouteProp<HotelStackParamList, "detail_hotel">;

export default function DetailHotelScreen() {
  const route = useRoute<DetailHotelRoute>();
  const navigation = useNavigation<NavigationProp>();

  const { id } = route.params;
  const [showmodal, setShowModal] = useState(false);
  const [modalmessage, setModalMessage] = useState("");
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
    if (res.statusCode === 200) {
      navigation.navigate("thanhToan", { id });
    } else {
      setModalMessage(res.message);
      setShowModal(true);
    }
  };
  const handleConfirm = () => {
    navigation.navigate("Profile", { screen: "CapNhatThongTin" });
    setShowModal(false);
  };
  const handleCancel = () => {
    setShowModal(false);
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
      {/* MODAL*/}
      <Modal
        visible={showmodal}
        transparent
        animationType="fade"
        onRequestClose={handleCancel}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Ionicons
              name="alert-circle-outline"
              size={48}
              color="#4A90E2"
              style={{ alignSelf: "center", marginBottom: 10 }}
            />
            <Text style={styles.modalTitle}>Thông báo</Text>
            <Text style={styles.modalMessage}>{modalmessage}</Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.modalConfirm}
                onPress={handleConfirm}
              >
                <Text style={styles.modalConfirmText}>Cập nhật ngay</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.modalCancel}
                onPress={handleCancel}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
    textAlign: "center",
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 15,
    color: "#555",
    textAlign: "center",
    marginBottom: 25,
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-evenly",
  },
  modalConfirm: {
    backgroundColor: "#4A90E2",
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  modalConfirmText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  modalCancel: {
    backgroundColor: "#e0e0e0",
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  modalCancelText: {
    color: "#333",
    fontWeight: "600",
    fontSize: 15,
  },
});
