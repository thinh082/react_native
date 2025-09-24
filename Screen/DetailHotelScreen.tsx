import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ShowToast } from "../utils/ToastMessage";
import { DatHotelHandle } from "../services/detail_hotel";

export default function DetailHotelScreen() {
  const room = sampleRoom;
  let idTaiKhoan = 13;
  const submitHandle = () => {
    DatHotelHandle(idTaiKhoan)
      .then((data) => {
        if (data.statusCode === 200) {
          ShowToast(data.statusCode, data.message);
        } else {
          ShowToast(data.statusCode, data.message);
        }
      })
      .catch((error) => {
        ShowToast(222, error.message);
      });
  };
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.contentContainer}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        <Image
          source={require("../assets/khs1.jpg")}
          style={styles.image}
          resizeMode="cover"
        />

        <View style={styles.content}>
          <Text style={styles.title}>{room.title}</Text>
          <Text style={styles.price}>{formatPrice(room.price)} / đêm</Text>

          <Text style={styles.subtitle}>Mô tả</Text>
          <Text style={styles.description}>{room.description}</Text>
        </View>
      </ScrollView>

      {/* Nút đặt phòng cố định ở cuối */}
      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.button}
          onPress={() => submitHandle()}
        >
          <Ionicons name="bed-outline" size={20} color="#fff" />
          <Text style={styles.buttonText}>Đặt phòng</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const formatPrice = (p: number): string => {
  return p.toLocaleString("vi-VN") + " đ";
};

const sampleRoom = {
  title: "Phòng Superior - 1 Giường King",
  price: 450000,
  description:
    "Phòng rộng 28m², có máy lạnh, wifi miễn phí, TV, tủ lạnh nhỏ.\n" +
    "Tiện nghi đầy đủ cho 2 khách. Giường êm, view thành phố.\n" +
    "Bao gồm dịch vụ dọn phòng hàng ngày.",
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
});
