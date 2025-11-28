import React, { useMemo, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  LayDanhSachChiTietPhieuGiamGia,
  ChiTietPhieuGiamGiaModel,
} from "../../services/phieugiamgia";
import { useRoute, RouteProp } from "@react-navigation/native";
import { Linking } from "react-native";
import * as signalR from "@microsoft/signalr";
import { DatVe as DatVeApi, DatVeRequest } from "../../services/chuyenbay";
import { ShowToast } from "../../utils/ToastMessage";

type SeatItem = {
  id: number;
  soGhe: string;
  gia: number;
};

type FlightPaymentParams = {
  idChuyenBay: number;
  idTuyenBay: number;
  idLichBay: number;
  maSanBayDi: string;
  maSanBayDen: string;
  thoiGianDi: string; // ISO or display string
  thoiGianDen: string; // ISO or display string
  selectedSeats: SeatItem[];
  giaLichBay?: number;
};

type RouteParams = RouteProp<Record<string, FlightPaymentParams>, string>;

export default function ThanhToanScreen() {
  const route = useRoute<RouteParams>();
  const {
    idChuyenBay = 0,
    idTuyenBay = 0,
    idLichBay = 0,
    maSanBayDi = "",
    maSanBayDen = "",
    thoiGianDi = "",
    thoiGianDen = "",
    selectedSeats = [],
    giaLichBay,
  } = (route.params || {}) as FlightPaymentParams;

  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [voucherModalVisible, setVoucherModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [listVoucher, setListVoucher] = useState<ChiTietPhieuGiamGiaModel[]>(
    []
  );
  const [selectedVoucher, setSelectedVoucher] =
    useState<ChiTietPhieuGiamGiaModel | null>(null);
  const [modalThanhToan, setModalThanhToan] = useState(false);
  const HUB_URL =
    "https://audrina-subultimate-ghostily.ngrok-free.dev/hubs/notify";

  const baseTotal = useMemo(() => {
    // Giá = lichBay.gia * số lượng ghế đã chọn
    return selectedSeats.length * (giaLichBay || 0);
  }, [selectedSeats, giaLichBay]);

  const totalPrice = useMemo(() => {
    let tong = baseTotal;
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
  }, [baseTotal, selectedVoucher]);

  const formatPrice = (p: number) => `${p.toLocaleString("vi-VN")} đ`;

  const handleSelectPayment = (method: string) => {
    setPaymentModalVisible(false);
    let selectedPayment = 0;
    switch (method) {
      case "Thanh toán tại quầy":
        selectedPayment = 1;
        break;
      case "Thanh toán VNPAY":
        selectedPayment = 2;
        break;
      case "Thanh toán PayPal":
        selectedPayment = 3;
        break;
    }
    if (selectedPayment === 0) return;
    confirmBooking(selectedPayment);
  };

  const loadVoucher = async () => {
    try {
      const res = await LayDanhSachChiTietPhieuGiamGia();
      if (res.statusCode === 200) {
        setListVoucher(res.data2 || []);
      }
    } catch {}
  };

  const confirmBooking = async (selectedPayment: number) => {
    try {
      setSubmitting(true);
      const payload: DatVeRequest = {
        IdChuyenBay: idChuyenBay ?? 0,
        IdTuyenBay: idTuyenBay ?? 0,
        IdLichBay: idLichBay ?? 0,
        IdGheNgois: selectedSeats.map((s) => s.id),
        IdChiTietPhieuGiamGia: selectedVoucher?.id,
        Gia: totalPrice,
        SelectedPayment: selectedPayment,
      };

      const res = await DatVeApi(payload);

      if (res.statusCode === 200) {
        ShowToast(200, res.message || "Đặt vé thành công!");
      } else if (res.statusCode === 201 || res.statusCode === 202) {
        // Tạo kết nối SignalR và join group theo state
        const conn = new signalR.HubConnectionBuilder()
          .withUrl(HUB_URL, {
            skipNegotiation: true,
            transport: signalR.HttpTransportType.WebSockets,
          })
          .withAutomaticReconnect()
          .build();

        if (res.statusCode === 201) {
          // VNPay
          conn.on("ReceivePaymentResult", (data: any) => {
            conn.stop();
            if (data?.statusCode === 200) {
              setModalThanhToan(true);
            }
          });
        } else {
          // PayPal
          conn.on("ReceivePaymentResult_PayPal", (data: any) => {
            conn.stop();
            if (data?.statusCode === 200) {
              setModalThanhToan(true);
            }
          });
        }

        conn
          .start()
          .then(async () => {
            try {
              await conn.invoke("JoinGroup", (res as any).state);
            } catch {}
            if (res.url) {
              Linking.openURL(res.url);
            }
          })
          .catch(() => {});
      } else {
        ShowToast(500, res.message || "Đặt vé thất bại!");
      }
    } catch (e) {
      ShowToast(500, "Lỗi kết nối server");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.contentContainer}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin chuyến bay</Text>
          <View style={styles.flightRow}>
            <View style={styles.flightCell}>
              <Text style={styles.label}>Mã sân bay đi</Text>
              <Text style={styles.value}>{maSanBayDi}</Text>
            </View>
            <View style={styles.flightCell}>
              <Text style={styles.label}>Mã sân bay đến</Text>
              <Text style={styles.value}>{maSanBayDen}</Text>
            </View>
          </View>
          <View style={styles.flightRow}>
            <View style={styles.flightCell}>
              <Text style={styles.label}>Thời gian đi</Text>
              <Text style={styles.value}>{thoiGianDi}</Text>
            </View>
            <View style={styles.flightCell}>
              <Text style={styles.label}>Thời gian đến</Text>
              <Text style={styles.value}>{thoiGianDen}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Danh sách ghế đã chọn</Text>
          {selectedSeats.length === 0 ? (
            <Text style={styles.emptyText}>Chưa có ghế nào được chọn</Text>
          ) : (
            <View style={styles.seatsContainer}>
              {selectedSeats.map((item, idx) => (
                <View key={`${item.id}-${idx}`} style={styles.seatItem}>
                  <View style={styles.seatInfo}>
                    <Ionicons name="person-outline" size={20} color="#4A90E2" />
                    <View style={styles.seatDetails}>
                      <Text style={styles.seatLabel}>Ghế {item.soGhe}</Text>
                      <Text style={styles.seatClass}>Hạng phổ thông</Text>
                    </View>
                  </View>
                  <View style={styles.seatPriceContainer}>
                    <Text style={styles.seatPrice}>
                      {formatPrice(giaLichBay || 0)}
                    </Text>
                    <Text style={styles.seatPriceLabel}>/người</Text>
                  </View>
                </View>
              ))}
              <View style={styles.seatsSummary}>
                <Text style={styles.seatsSummaryText}>
                  Tổng {selectedSeats.length} ghế •{" "}
                  {formatPrice(selectedSeats.length * (giaLichBay || 0))}
                </Text>
              </View>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.voucherBtn}
          onPress={() => {
            setVoucherModalVisible(true);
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

        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>Tổng tiền</Text>
          <Text style={styles.totalValue}>{formatPrice(totalPrice)}</Text>
        </View>
      </ScrollView>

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
              onPress={() => handleSelectPayment("Thanh toán tại quầy")}
            >
              <Text style={styles.paymentText}>🏨 Thanh toán tại quầy</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.paymentItem}
              onPress={() => handleSelectPayment("Thanh toán VNPAY")}
            >
              <Text style={styles.paymentText}>💳 Thanh toán VNPAY</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.paymentItem}
              onPress={() => handleSelectPayment("Thanh toán PayPal")}
            >
              <Text style={styles.paymentText}>💰 Thanh toán PayPal</Text>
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

      {/* Modal danh sách voucher */}
      <Modal
        visible={voucherModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setVoucherModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Chọn phiếu giảm giá</Text>
            {listVoucher.length === 0 ? (
              <Text style={{ textAlign: "center", color: "#666" }}>
                Không có phiếu giảm giá khả dụng
              </Text>
            ) : (
              <ScrollView style={{ maxHeight: 360 }}>
                {listVoucher.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.voucherItem,
                      selectedVoucher?.id === item.id && {
                        borderColor: "#28a745",
                        borderWidth: 2,
                      },
                    ]}
                    onPress={() => {
                      setSelectedVoucher(item);
                      setVoucherModalVisible(false);
                    }}
                  >
                    <Text style={styles.voucherCode}>{item.maGiamGia}</Text>
                    <Text style={styles.voucherDesc}>{item.noiDung}</Text>
                    <Text style={styles.voucherValue}>
                      {item.idLoaiGiamGia === 1
                        ? `Giảm ${Number(item.giaTriGiam)}%`
                        : `Giảm ${formatPrice(Number(item.giaTriGiam))}`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setVoucherModalVisible(false)}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal thanh toán thành công */}
      <Modal
        visible={modalThanhToan}
        transparent
        animationType="fade"
        onRequestClose={() => setModalThanhToan(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successBox}>
            <Text style={styles.successIcon}>🎉</Text>
            <Text style={styles.successTitle}>Thanh toán thành công!</Text>
            <Text style={styles.successMessage}>
              Cảm ơn bạn đã thanh toán. Đơn hàng của bạn đang được xử lý.
            </Text>
            <TouchableOpacity
              style={styles.successBtn}
              onPress={() => setModalThanhToan(false)}
            >
              <Text style={styles.successBtnText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  contentContainer: { flex: 1 },
  section: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
    marginBottom: 10,
  },

  flightRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  flightCell: {
    flex: 1,
    backgroundColor: "#f7f7f7",
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#eee",
  },
  label: { fontSize: 12, color: "#666" },
  value: { fontSize: 16, fontWeight: "700", color: "#333", marginTop: 4 },

  emptyText: { color: "#666", fontStyle: "italic" },
  seatsContainer: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 12,
  },
  seatItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 1,
  },
  seatInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  seatDetails: {
    marginLeft: 12,
  },
  seatLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
  },
  seatClass: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  seatPriceContainer: {
    alignItems: "flex-end",
  },
  seatPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: "#059669",
  },
  seatPriceLabel: {
    fontSize: 12,
    color: "#6b7280",
  },
  seatsSummary: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    alignItems: "center",
  },
  seatsSummaryText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },

  totalBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 8,
    borderTopColor: "#f5f5f5",
  },
  totalLabel: { fontSize: 16, fontWeight: "600", color: "#333" },
  totalValue: { fontSize: 18, fontWeight: "700", color: "#d9534f" },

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
  paymentItem: {
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 12,
  },
  paymentText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  closeBtn: {
    marginTop: 10,
    padding: 12,
    backgroundColor: "#333",
    borderRadius: 8,
    alignItems: "center",
  },
  successBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
  },
  successIcon: { fontSize: 48, marginBottom: 8 },
  successTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#28a745",
    marginBottom: 6,
  },
  successMessage: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    marginBottom: 14,
  },
  successBtn: {
    backgroundColor: "#28a745",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  successBtnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
