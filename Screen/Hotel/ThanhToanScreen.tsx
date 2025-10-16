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
  FlatList,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  useRoute,
  RouteProp,
  useNavigation,
  CommonActions,
} from "@react-navigation/native";
import { HotelStackParamList } from "../../Types/NavigationTypes";
import { GetDetailHotel, DatHotelHandle } from "../../services/detail_hotel";
import { LayDanhSachChiTietPhieuGiamGia } from "../../services/phieugiamgia";
import { ChiTietPhieuGiamGiaModel } from "../../services/phieugiamgia";
import { ShowToast } from "../../utils/ToastMessage";
import * as signalR from "@microsoft/signalr";
type ThanhToanRoute = RouteProp<HotelStackParamList, "thanhToan">;
const HUB_URL =
  "https://audrina-subultimate-ghostily.ngrok-free.dev/hubs/notify";
export default function ThanhToanScreen() {
  const route = useRoute<ThanhToanRoute>();
  const navigation = useNavigation();
  const { id } = route.params;
  const [selectedPayment, setSelectedPayment] = useState<number>(1);
  const [force, setForce] = useState(false);
  const [room, setRoom] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // state phiếu giảm giá
  const [modalVisible, setModalVisible] = useState(false);
  const [listVoucher, setListVoucher] = useState<ChiTietPhieuGiamGiaModel[]>(
    []
  );
  const [selectedVoucher, setSelectedVoucher] =
    useState<ChiTietPhieuGiamGiaModel | null>(null);

  // modal xác nhận khi trả về 400
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // modal chọn phương thức thanh toán
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);

  // state phiếu giảm giá
  const [modalThanhToan, setmodalThanhToan] = useState(false);
  useEffect(() => {
    GetDetailHotel(id)
      .then((res) => {
        setRoom(res.data);
      })
      .catch(() => {
        ShowToast(500, "Không thể tải thông tin phòng");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const loadVoucher = async () => {
    try {
      const res = await LayDanhSachChiTietPhieuGiamGia();
      if (res.statusCode === 200) {
        setListVoucher(res.data2 || []);
      } else {
        ShowToast(500, "Không tải được danh sách phiếu giảm giá");
      }
    } catch {
      ShowToast(500, "Lỗi server khi tải phiếu giảm giá");
    }
  };

  const tinhTongTien = (): number => {
    if (!room) return 0;
    let tong = room.gia ?? 0;
    if (selectedVoucher) {
      const giam = Number(selectedVoucher.giaTriGiam);
      if (selectedVoucher.idLoaiGiamGia === 1) {
        tong = tong - (tong * giam) / 100;
      } else if (selectedVoucher.idLoaiGiamGia === 2) {
        tong = tong - giam;
      }
      if (tong < 0) tong = 0;
    }
    return tong;
  };

  const confirmBooking = async (isForce = false) => {
    try {
      setSubmitting(true);
      const res = await DatHotelHandle(
        id,
        selectedVoucher?.id ?? 0,
        isForce,
        tinhTongTien(),
        selectedPayment
      );
      if (res.statusCode === 200) {
        ShowToast(200, "Đặt phòng thành công!");
        navigation.getParent()?.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [
              {
                name: "Main",
                state: { index: 0, routes: [{ name: "Home" }] },
              },
            ],
          })
        );
      } else if (res.statusCode === 502) {
        // mở modal xác nhận
        setErrorMessage(res.message || "Có lỗi xảy ra!");
        setConfirmModalVisible(true);
      } else if (res.statusCode === 201) {
        const conn = new signalR.HubConnectionBuilder()
          .withUrl(HUB_URL, {
            skipNegotiation: true,
            transport: signalR.HttpTransportType.WebSockets,
          })
          .withAutomaticReconnect()
          .build();

        conn.on("ReceivePaymentResult", (data: any) => {
          console.log("📩 Received from SignalR:", data);
          conn.stop();
          if (data.statusCode === 200) {
            setmodalThanhToan(true);
            // navigation.getParent()?.dispatch(
            //   CommonActions.reset({
            //     index: 0,
            //     routes: [
            //       {
            //         name: "Main",
            //         state: { index: 0, routes: [{ name: "Home" }] },
            //       },
            //     ],
            //   })
            // );
          } else {
            console.warn("⚠️ Payment failed:", data);
          }
        });

        conn
          .start()
          .then(async () => {
            console.log("SignalR connected");
            await conn.invoke("JoinGroup", res.state); // join đúng group
            console.log("Joined group", res.state);

            Linking.openURL(res.url); // mở link thanh toán
          })
          .catch((err) => console.error("SignalR connect error:", err));
      } else if(res.statusCode === 202){
        const conn = new signalR.HubConnectionBuilder()
          .withUrl(HUB_URL, {
            skipNegotiation: true,
            transport: signalR.HttpTransportType.WebSockets,
          })
          .withAutomaticReconnect()
          .build();

        conn.on("ReceivePaymentResult_PayPal", (data: any) => {
          console.log("📩 Received from SignalR:", data);
          conn.stop();
          if (data.statusCode === 200) {
            setmodalThanhToan(true);
            // navigation.getParent()?.dispatch(
            //   CommonActions.reset({
            //     index: 0,
            //     routes: [
            //       {
            //         name: "Main",
            //         state: { index: 0, routes: [{ name: "Home" }] },
            //       },
            //     ],
            //   })
            // );
          } else {
            console.warn("⚠️ Payment failed:", data);
          }
        });

        conn
          .start()
          .then(async () => {
            console.log("SignalR connected");
            await conn.invoke("JoinGroup", res.state); // join đúng group
            console.log("Joined group", res.state);

            Linking.openURL(res.url); // mở link thanh toán
          })
          .catch((err) => console.error("SignalR connect error:", err));
      }
      else {
        ShowToast(500, res.message || "Đặt phòng thất bại!");
      }
    } catch {
      ShowToast(500, "Lỗi kết nối server");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmForce = () => {
    setForce(true);
    setConfirmModalVisible(false);
    confirmBooking(true);
  };

  // chọn phương thức thanh toán
  const handleSelectPayment = (method: string) => {
    setPaymentModalVisible(false);
    switch (method) {
      case "Thanh toán tại khách sạn":
        setSelectedPayment(1);
        break;
      case "Thanh toán VNPAY":
        setSelectedPayment(2);
        break;
      case "Thanh toán Paypal":
        setSelectedPayment(3);
        break;
    }
    confirmBooking();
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
      <ScrollView style={styles.contentContainer}>
        <Image source={{ uri: room.hinh }} style={styles.image} />

        <View style={styles.content}>
          <Text style={styles.title}>{room.tenPhong}</Text>
          <Text style={styles.price}>{formatPrice(room.gia)} / đêm</Text>

          <Text style={styles.subtitle}>Mô tả</Text>
          <Text style={styles.description}>{room.moTa}</Text>
        </View>

        {/* Nút chọn phiếu giảm giá */}
        <TouchableOpacity
          style={styles.voucherBtn}
          onPress={() => {
            setModalVisible(true);
            loadVoucher();
          }}
        >
          <Ionicons name="pricetags-outline" size={20} color="#fff" />
          <Text style={styles.voucherText}>
            {selectedVoucher
              ? `Đã chọn: ${selectedVoucher.maGiamGia}`
              : "Chọn phiếu giảm giá"}
          </Text>
        </TouchableOpacity>

        {/* Hiển thị tổng tiền */}
        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>Tổng tiền: </Text>
          <Text style={styles.totalValue}>{formatPrice(tinhTongTien())}</Text>
        </View>
      </ScrollView>

      {/* Footer xác nhận thanh toán */}
      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.button, submitting && { opacity: 0.6 }]}
          onPress={() => setPaymentModalVisible(true)}
          disabled={submitting}
        >
          <Ionicons name="checkmark-circle-outline" size={22} color="#fff" />
          <Text style={styles.buttonText}>
            {submitting ? "Đang xử lý..." : "Xác nhận & Thanh toán"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modal danh sách voucher */}
      <Modal
        visible={modalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Chọn phiếu giảm giá</Text>
            <FlatList
              data={listVoucher}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.voucherItem,
                    selectedVoucher?.id === item.id && {
                      borderColor: "#28a745",
                      borderWidth: 2,
                    },
                  ]}
                  onPress={() => {
                    setSelectedVoucher(item);
                    setModalVisible(false);
                  }}
                >
                  <Text style={styles.voucherCode}>{item.maGiamGia}</Text>
                  <Text style={styles.voucherDesc}>{item.noiDung}</Text>
                  <Text style={styles.voucherValue}>
                    {item.idLoaiGiamGia === 1
                      ? `Giảm ${item.giaTriGiam}%`
                      : `Giảm ${formatPrice(Number(item.giaTriGiam))}`}
                  </Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal xác nhận khi API trả về 502 */}
      <Modal
        visible={confirmModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{errorMessage}</Text>
            <View style={{ flexDirection: "row", marginTop: 20 }}>
              <TouchableOpacity
                style={[
                  styles.button,
                  { backgroundColor: "#ccc", flex: 1, marginRight: 10 },
                ]}
                onPress={() => setConfirmModalVisible(false)}
              >
                <Text>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: "#28a745", flex: 1 }]}
                onPress={handleConfirmForce}
              >
                <Text style={{ color: "#fff" }}>Xác nhận đặt</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal chọn phương thức thanh toán */}
      <Modal
        visible={paymentModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPaymentModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Chọn phương thức thanh toán</Text>

            <TouchableOpacity
              style={styles.paymentItem}
              onPress={() => handleSelectPayment("Thanh toán tại khách sạn")}
            >
              <Text style={styles.paymentText}>
                🏨 Thanh toán tại khách sạn
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.paymentItem}
              onPress={() => handleSelectPayment("Thanh toán VNPAY")}
            >
              <Text style={styles.paymentText}>💳 Thanh toán VNPAY</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.paymentItem}
              onPress={() => handleSelectPayment("Thanh toán Paypal")}
            >
              <Text style={styles.paymentText}>💰 Thanh toán Paypal</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setPaymentModalVisible(false)}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {/* Modal thanh toán */}
      <Modal

        visible={modalThanhToan}
        animationType="fade"
        transparent
        onRequestClose={() => setmodalThanhToan(false)}
      >
        <View style={styles.modalCenterOverlay}>
          <View style={styles.successBox}>
            <Text style={styles.successIcon}>🎉</Text>
            <Text style={styles.successTitle}>Thanh toán thành công!</Text>
            <Text style={styles.successMessage}>
              Cảm ơn bạn đã thanh toán. Đơn hàng của bạn đang được xử lý.
            </Text>

            <TouchableOpacity
              style={styles.successBtn}
              onPress={() => setmodalThanhToan(false)}
            >
              <Text style={styles.successBtnText}>Đóng</Text>
            </TouchableOpacity>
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
  container: { flex: 1, backgroundColor: "#fff" },
  contentContainer: { flex: 1 },
  image: { width: "100%", height: 240, backgroundColor: "#eee" },
  content: { paddingHorizontal: 16, paddingTop: 20 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 6, color: "#222" },
  price: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0a8f3f",
    marginBottom: 16,
  },
  subtitle: { fontSize: 15, fontWeight: "600", marginBottom: 8, color: "#333" },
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
    backgroundColor: "#28a745",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  // voucher styles
  voucherBtn: {
    flexDirection: "row",
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    gap: 8,
  },
  voucherText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  totalBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 30,
  },
  totalLabel: { fontSize: 16, fontWeight: "600", color: "#333" },
  totalValue: { fontSize: 18, fontWeight: "700", color: "#d9534f" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    color: "#222",
    textAlign: "center",
  },
  voucherItem: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 10,
  },
  voucherCode: { fontWeight: "700", fontSize: 16, color: "#333" },
  voucherDesc: { fontSize: 13, color: "#666", marginVertical: 4 },
  voucherValue: { fontSize: 14, fontWeight: "600", color: "#28a745" },
  closeBtn: {
    marginTop: 10,
    padding: 12,
    backgroundColor: "#333",
    borderRadius: 8,
    alignItems: "center",
  },

  // payment modal
  paymentItem: {
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 12,
  },
  modalCenterOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  paymentText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  successBox: {
    backgroundColor: "#fff",
    width: "80%",
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 10,
  },
  successIcon: {
    fontSize: 48,
    marginBottom: 10,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#28a745",
    marginBottom: 8,
  },
  successMessage: {
    fontSize: 15,
    color: "#555",
    textAlign: "center",
    marginBottom: 20,
  },
  successBtn: {
    backgroundColor: "#28a745",
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  successBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
