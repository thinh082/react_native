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
  StatusBar,
  Platform,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import {
  LayDanhSachChiTietPhieuGiamGia,
  ChiTietPhieuGiamGiaModel,
} from "../../services/phieugiamgia";
import { useRoute, RouteProp, useNavigation } from "@react-navigation/native";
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
  const navigation = useNavigation();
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
    } catch { }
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
            } catch { }
            if (res.url) {
              Linking.openURL(res.url);
            }
          })
          .catch(() => { });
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
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header Gradient */}
      <LinearGradient
        colors={["#4c669f", "#3b5998", "#192f6a"]}
        style={styles.headerGradient}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Thanh toán</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.contentContainer}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Flight Info Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="airplane" size={20} color="#4c669f" style={{ marginRight: 8 }} />
            <Text style={styles.cardTitle}>Thông tin chuyến bay</Text>
          </View>

          <View style={styles.flightInfoRow}>
            <View style={styles.flightInfoItem}>
              <Text style={styles.flightLabel}>Từ</Text>
              <Text style={styles.flightValue}>{maSanBayDi}</Text>
              <Text style={styles.flightTime}>{thoiGianDi ? new Date(thoiGianDi).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}</Text>
              <Text style={styles.flightDate}>{thoiGianDi ? new Date(thoiGianDi).toLocaleDateString('vi-VN') : ""}</Text>
            </View>

            <View style={styles.flightArrow}>
              <Ionicons name="arrow-forward" size={20} color="#cbd5e1" />
            </View>

            <View style={styles.flightInfoItem}>
              <Text style={styles.flightLabel}>Đến</Text>
              <Text style={styles.flightValue}>{maSanBayDen}</Text>
              <Text style={styles.flightTime}>{thoiGianDen ? new Date(thoiGianDen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}</Text>
              <Text style={styles.flightDate}>{thoiGianDen ? new Date(thoiGianDen).toLocaleDateString('vi-VN') : ""}</Text>
            </View>
          </View>
        </View>

        {/* Selected Seats Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="people" size={20} color="#4c669f" style={{ marginRight: 8 }} />
            <Text style={styles.cardTitle}>Ghế đã chọn</Text>
          </View>

          {selectedSeats.length === 0 ? (
            <Text style={styles.emptyText}>Chưa có ghế nào được chọn</Text>
          ) : (
            <View>
              {selectedSeats.map((item, idx) => (
                <View key={`${item.id}-${idx}`} style={styles.seatItem}>
                  <View style={styles.seatIcon}>
                    <Ionicons name="person" size={16} color="#fff" />
                  </View>
                  <View style={styles.seatDetails}>
                    <Text style={styles.seatLabel}>Ghế {item.soGhe}</Text>
                    <Text style={styles.seatClass}>Hạng phổ thông</Text>
                  </View>
                  <Text style={styles.seatPrice}>{formatPrice(giaLichBay || 0)}</Text>
                </View>
              ))}
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tổng {selectedSeats.length} ghế</Text>
                <Text style={styles.summaryValue}>{formatPrice(selectedSeats.length * (giaLichBay || 0))}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Voucher Selection */}
        <TouchableOpacity
          style={styles.voucherCard}
          activeOpacity={0.8}
          onPress={() => {
            setVoucherModalVisible(true);
            loadVoucher();
          }}
        >
          <View style={styles.voucherLeft}>
            <View style={styles.voucherIcon}>
              <Ionicons name="pricetag" size={20} color="#fff" />
            </View>
            <View>
              <Text style={styles.voucherTitle}>Phiếu giảm giá</Text>
              <Text style={styles.voucherSubtitle}>
                {selectedVoucher ? selectedVoucher.maGiamGia : "Chọn mã giảm giá"}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
        </TouchableOpacity>

        {/* Total Price Card */}
        <View style={styles.totalCard}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tạm tính</Text>
            <Text style={styles.totalValueSmall}>{formatPrice(baseTotal)}</Text>
          </View>
          {selectedVoucher && (
            <View style={styles.totalRow}>
              <Text style={styles.discountLabel}>Giảm giá</Text>
              <Text style={styles.discountValue}>- {formatPrice(baseTotal - totalPrice)}</Text>
            </View>
          )}
          <View style={styles.divider} />
          <View style={styles.totalRowMain}>
            <Text style={styles.totalLabelMain}>Tổng thanh toán</Text>
            <Text style={styles.totalValueMain}>{formatPrice(totalPrice)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.payButton}
          onPress={() => setPaymentModalVisible(true)}
          disabled={submitting}
        >
          <LinearGradient
            colors={["#4c669f", "#3b5998"]}
            style={styles.payGradient}
          >
            {submitting ? (
              <Text style={styles.payText}>Đang xử lý...</Text>
            ) : (
              <>
                <Text style={styles.payText}>Thanh toán ngay</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </>
            )}
          </LinearGradient>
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
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Phương thức thanh toán</Text>
              <TouchableOpacity onPress={() => setPaymentModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.paymentOption}
              onPress={() => handleSelectPayment("Thanh toán tại quầy")}
            >
              <View style={[styles.paymentIcon, { backgroundColor: "#e2e8f0" }]}>
                <Ionicons name="business" size={24} color="#475569" />
              </View>
              <Text style={styles.paymentText}>Thanh toán tại quầy</Text>
              <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.paymentOption}
              onPress={() => handleSelectPayment("Thanh toán VNPAY")}
            >
              <View style={[styles.paymentIcon, { backgroundColor: "#e0f2fe" }]}>
                <Ionicons name="card" size={24} color="#0ea5e9" />
              </View>
              <Text style={styles.paymentText}>Thanh toán VNPAY</Text>
              <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.paymentOption}
              onPress={() => handleSelectPayment("Thanh toán PayPal")}
            >
              <View style={[styles.paymentIcon, { backgroundColor: "#fef3c7" }]}>
                <Ionicons name="logo-paypal" size={24} color="#d97706" />
              </View>
              <Text style={styles.paymentText}>Thanh toán PayPal</Text>
              <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal danh sách voucher */}
      <Modal
        visible={voucherModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setVoucherModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { height: '70%', marginTop: 'auto', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chọn phiếu giảm giá</Text>
              <TouchableOpacity onPress={() => setVoucherModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {listVoucher.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="ticket-outline" size={48} color="#cbd5e1" />
                <Text style={styles.emptyText}>Không có phiếu giảm giá khả dụng</Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {listVoucher.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.voucherItem,
                      selectedVoucher?.id === item.id && styles.voucherItemSelected
                    ]}
                    onPress={() => {
                      setSelectedVoucher(item);
                      setVoucherModalVisible(false);
                    }}
                  >
                    <View style={styles.voucherLeftCol}>
                      <View style={styles.voucherIconSmall}>
                        <Ionicons name="gift" size={16} color="#fff" />
                      </View>
                    </View>
                    <View style={styles.voucherRightCol}>
                      <Text style={styles.voucherCode}>{item.maGiamGia}</Text>
                      <Text style={styles.voucherDesc}>{item.noiDung}</Text>
                      <Text style={styles.voucherValue}>
                        {item.idLoaiGiamGia === 1
                          ? `Giảm ${Number(item.giaTriGiam)}%`
                          : `Giảm ${formatPrice(Number(item.giaTriGiam))}`}
                      </Text>
                    </View>
                    {selectedVoucher?.id === item.id && (
                      <Ionicons name="checkmark-circle" size={24} color="#3b82f6" />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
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
            <View style={styles.successIconContainer}>
              <Ionicons name="checkmark" size={40} color="#fff" />
            </View>
            <Text style={styles.successTitle}>Thanh toán thành công!</Text>
            <Text style={styles.successMessage}>
              Cảm ơn bạn đã đặt vé. Đơn hàng của bạn đang được xử lý.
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  headerGradient: {
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight! + 10 : 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    zIndex: 1,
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
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#334155",
  },
  flightInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  flightInfoItem: {
    flex: 1,
    alignItems: "center",
  },
  flightArrow: {
    paddingHorizontal: 10,
  },
  flightLabel: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 4,
  },
  flightValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 4,
  },
  flightTime: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
  },
  flightDate: {
    fontSize: 12,
    color: "#94a3b8",
  },
  emptyText: {
    textAlign: "center",
    color: "#94a3b8",
    fontStyle: "italic",
    padding: 20,
  },
  seatItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  seatIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#3b82f6",
    justifyContent: "center",
    alignItems: "center",
  },
  seatDetails: {
    flex: 1,
    marginLeft: 12,
  },
  seatLabel: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1e293b",
  },
  seatClass: {
    fontSize: 12,
    color: "#64748b",
  },
  seatPrice: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0f172a",
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginVertical: 10,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
  },
  voucherCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  voucherLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  voucherIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f59e0b",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  voucherTitle: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 2,
  },
  voucherSubtitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
  },
  totalCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  totalValueSmall: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
  },
  discountLabel: {
    fontSize: 14,
    color: "#10b981",
  },
  discountValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#10b981",
  },
  totalRowMain: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
  },
  totalLabelMain: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
  },
  totalValueMain: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ef4444",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 30 : 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  payButton: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#4c669f",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  payGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  payText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginRight: 8,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0f172a",
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  paymentIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  paymentText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#334155",
  },
  // Voucher Modal
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  voucherItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
  },
  voucherItemSelected: {
    borderColor: "#3b82f6",
    backgroundColor: "#eff6ff",
  },
  voucherLeftCol: {
    width: 50,
    backgroundColor: "#3b82f6",
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#e2e8f0",
    borderStyle: "dashed",
  },
  voucherIconSmall: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  voucherRightCol: {
    flex: 1,
    padding: 12,
  },
  voucherCode: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 4,
  },
  voucherDesc: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 4,
  },
  voucherValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#10b981",
  },
  // Success Modal
  successBox: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 30,
    alignItems: "center",
    elevation: 10,
  },
  successIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 10,
    textAlign: "center",
  },
  successMessage: {
    fontSize: 16,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 24,
  },
  successBtn: {
    backgroundColor: "#10b981",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  successBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

