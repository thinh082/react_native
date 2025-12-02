import React, { useState, useEffect } from "react";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import { ProfileStackParamList } from "../../Types/NavigationTypes";
import { ChiTietDichVuHandle } from "../../services/dichvu";
import { HuyDatVe } from "../../services/chuyenbay";
import { formatTimeByAirport, getTimezoneByAirportCode } from "../../utils/timezoneConverter";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

export type ChiTietDichVuRouteProp = RouteProp<
  ProfileStackParamList,
  "ChiTietDichVu"
>;

const ChiTietDichVuScreen: React.FC = () => {
  const route = useRoute<ChiTietDichVuRouteProp>();
  const navigation = useNavigation();
  const { idDichVu, loaiDichVu } = route.params;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await ChiTietDichVuHandle(idDichVu, loaiDichVu);
        if (response?.statusCode === 200) {
          setData(response.data);
        } else {
          setError(response.message || "Không thể tải chi tiết dịch vụ");
        }
      } catch (error) {
        console.error("Lỗi khi load chi tiết dịch vụ:", error);
        setError("Đã xảy ra lỗi khi tải dữ liệu");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [idDichVu, loaiDichVu]);

  const formatDate = (val?: string | null) => {
    if (!val) return "-";
    try {
      const d = new Date(val);
      if (isNaN(d.getTime())) return String(val);
      return d.toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return String(val);
    }
  };

  const formatDateTimeByAirport = (utcDateTimeString: string | null, maSanBay: string | null) => {
    if (!utcDateTimeString || !maSanBay) return "-";
    try {
      const date = new Date(utcDateTimeString);
      if (isNaN(date.getTime())) return "-";

      const timeStr = formatTimeByAirport(utcDateTimeString, maSanBay);

      const timezone = getTimezoneByAirportCode(maSanBay);
      const localDateStr = date.toLocaleDateString('vi-VN', {
        timeZone: timezone,
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });

      return `${timeStr}, ${localDateStr}`;
    } catch (error) {
      return "-";
    }
  };

  const isFlightDeparted = (): boolean => {
    if (!data?.thoiGianBatDau) return false;
    try {
      const departureTime = new Date(data.thoiGianBatDau);
      const now = new Date();
      return departureTime < now;
    } catch {
      return false;
    }
  };

  const canCancel = (): boolean => {
    if (loaiDichVu !== 1) return false;
    if (isFlightDeparted()) return false;
    return true;
  };

  const handleCancelTicket = async () => {
    if (!cancelReason.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập lý do hủy vé");
      return;
    }

    setIsCancelling(true);

    try {
      if (loaiDichVu !== 1) {
        Alert.alert("Thông báo", "Chức năng hủy chỉ áp dụng cho vé máy bay");
        setIsCancelling(false);
        return;
      }

      const response = await HuyDatVe(idDichVu, cancelReason.trim());

      if (response.statusCode === 200) {
        Alert.alert(
          "Thành công",
          response.message || "Vé đã được hủy thành công",
          [
            {
              text: "OK",
              onPress: () => {
                setShowCancelModal(false);
                setCancelReason("");
                navigation.goBack();
              },
            },
          ]
        );
      } else {
        Alert.alert("Thông báo", response.message || "Không thể hủy vé. Vui lòng thử lại sau.");
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Đã xảy ra lỗi khi hủy vé";
      Alert.alert("Lỗi", errorMessage);
    } finally {
      setIsCancelling(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4c669f" />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
        <Text style={styles.errorText}>{error || "Không có dữ liệu"}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Quay lại</Text>
        </TouchableOpacity>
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
            <Text style={styles.headerTitle}>Chi tiết dịch vụ</Text>
            <View style={{ width: 24 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          {/* Thông tin cơ bản */}
          <View style={styles.sectionHeader}>
            <Ionicons name="receipt-outline" size={20} color="#4c669f" />
            <Text style={styles.sectionTitle}>Thông tin đặt chỗ</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Mã đặt chỗ</Text>
            <Text style={styles.valueHighlight}>{data.id || "-"}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.label}>Ngày đặt</Text>
            <Text style={styles.value}>{formatDate(data.ngayDat)}</Text>
          </View>

          {/* Thông tin chuyến bay */}
          {loaiDichVu === 1 && (
            <>
              <View style={styles.sectionHeader}>
                <Ionicons name="airplane-outline" size={20} color="#4c669f" />
                <Text style={styles.sectionTitle}>Thông tin chuyến bay</Text>
              </View>

              <View style={styles.flightRoute}>
                <View style={styles.airportContainer}>
                  <Text style={styles.airportCode}>{data.diemDi || "-"}</Text>
                  <Text style={styles.airportTime}>
                    {formatDateTimeByAirport(
                      data.thoiGianBatDau || (data as any).ThoiGianBatDau,
                      data.maSanBayDi || (data as any).MaSanBayDi
                    )}
                  </Text>
                </View>

                <View style={styles.flightIcon}>
                  <Ionicons name="airplane" size={24} color="#4c669f" />
                  <View style={styles.dottedLine} />
                </View>

                <View style={styles.airportContainer}>
                  <Text style={[styles.airportCode, { textAlign: 'right' }]}>{data.diemDen || "-"}</Text>
                  <Text style={[styles.airportTime, { textAlign: 'right' }]}>
                    {formatDateTimeByAirport(
                      data.thoiGianKetThuc || (data as any).ThoiGianKetThuc,
                      data.maSanBayDen || (data as any).MaSanBayDen
                    )}
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>

        {/* Nút hành động */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.cancelButton,
              (!canCancel() || isCancelling) && styles.buttonDisabled
            ]}
            onPress={() => setShowCancelModal(true)}
            disabled={!canCancel() || isCancelling}
          >
            <Ionicons name="close-circle-outline" size={20} color={(!canCancel() || isCancelling) ? "#94a3b8" : "#fff"} />
            <Text style={[
              styles.actionButtonText,
              (!canCancel() || isCancelling) && styles.buttonTextDisabled
            ]}>
              Hủy vé
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal hủy vé */}
      <Modal
        visible={showCancelModal}
        transparent
        animationType="fade"
        onRequestClose={() => !isCancelling && setShowCancelModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.warningIcon}>
                <Ionicons name="warning-outline" size={32} color="#ef4444" />
              </View>
              <Text style={styles.modalTitle}>Xác nhận hủy vé</Text>
            </View>

            <Text style={styles.modalSubtitle}>
              Hành động này không thể hoàn tác. Vui lòng nhập lý do hủy vé của bạn.
            </Text>

            <TextInput
              style={styles.reasonInput}
              placeholder="Nhập lý do hủy vé..."
              placeholderTextColor="#94a3b8"
              multiline
              numberOfLines={4}
              value={cancelReason}
              onChangeText={setCancelReason}
              editable={!isCancelling}
            />

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setShowCancelModal(false);
                  setCancelReason("");
                }}
                disabled={isCancelling}
              >
                <Text style={styles.modalButtonCancelText}>Đóng</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.modalButtonConfirm,
                  (!cancelReason.trim() || isCancelling) && styles.modalButtonDisabled,
                ]}
                onPress={handleCancelTicket}
                disabled={!cancelReason.trim() || isCancelling}
              >
                {isCancelling ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.modalButtonConfirmText}>Xác nhận hủy</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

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
  scrollContent: {
    padding: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: "#64748b",
  },
  value: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  valueHighlight: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#4c669f",
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginVertical: 15,
  },
  flightRoute: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 10,
  },
  airportContainer: {
    flex: 1,
  },
  airportCode: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  airportTime: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 4,
  },
  flightIcon: {
    alignItems: "center",
    justifyContent: "center",
    width: 60,
  },
  dottedLine: {
    height: 1,
    width: "100%",
    borderStyle: "dotted",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    marginTop: -12,
    zIndex: -1,
  },
  buttonContainer: {
    marginBottom: 30,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cancelButton: {
    backgroundColor: "#ef4444",
  },
  buttonDisabled: {
    backgroundColor: "#e2e8f0",
    elevation: 0,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
  buttonTextDisabled: {
    color: "#94a3b8",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#ef4444",
    textAlign: "center",
    marginVertical: 20,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#4c669f",
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 24,
    width: "100%",
    maxWidth: 340,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  modalHeader: {
    alignItems: "center",
    marginBottom: 16,
  },
  warningIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fee2e2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b",
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  reasonInput: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: "#1e293b",
    backgroundColor: "#f8fafc",
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 24,
  },
  modalButtonRow: {
    flexDirection: "row",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  modalButtonCancel: {
    backgroundColor: "#f1f5f9",
  },
  modalButtonConfirm: {
    backgroundColor: "#ef4444",
  },
  modalButtonDisabled: {
    backgroundColor: "#e2e8f0",
    opacity: 0.7,
  },
  modalButtonCancelText: {
    color: "#64748b",
    fontSize: 15,
    fontWeight: "600",
  },
  modalButtonConfirmText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});

export default ChiTietDichVuScreen;

