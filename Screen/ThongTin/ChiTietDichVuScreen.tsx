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
} from "react-native";
import { ProfileStackParamList } from "../../Types/NavigationTypes";
import { ChiTietDichVuHandle } from "../../services/dichvu";
import { HuyDatVe } from "../../services/chuyenbay";
import { formatTimeByAirport, getTimezoneByAirportCode } from "../../utils/timezoneConverter";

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
          console.log("📦 ChiTietDichVu Data:", JSON.stringify(response.data, null, 2));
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

  // Format datetime (giờ + ngày) theo múi giờ của sân bay - format: "HH:mm, DD/MM/YYYY"
  const formatDateTimeByAirport = (utcDateTimeString: string | null, maSanBay: string | null) => {
    console.log("🔍 formatDateTimeByAirport called with:", { utcDateTimeString, maSanBay });
    
    if (!utcDateTimeString || !maSanBay) {
      console.warn("⚠️ Missing data:", { utcDateTimeString, maSanBay });
      return "-";
    }
    
    try {
      const date = new Date(utcDateTimeString);
      if (isNaN(date.getTime())) {
        console.error("❌ Invalid date:", utcDateTimeString);
        return "-";
      }
      
      // Format giờ theo múi giờ sân bay
      const timeStr = formatTimeByAirport(utcDateTimeString, maSanBay);
      
      // Format ngày theo múi giờ sân bay
      const timezone = getTimezoneByAirportCode(maSanBay);
      const localDateStr = date.toLocaleDateString('vi-VN', {
        timeZone: timezone,
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
      
      const result = `${timeStr}, ${localDateStr}`;
      console.log("✅ Format result:", result);
      return result;
    } catch (error) {
      console.error("❌ Error formatting datetime:", error, { utcDateTimeString, maSanBay });
      return "-";
    }
  };

  // Kiểm tra xem thời gian khởi hành đã qua chưa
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
    // Chỉ cho phép hủy vé máy bay
    if (loaiDichVu !== 1) return false;
    // Không cho phép hủy nếu chuyến bay đã khởi hành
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
      // Chỉ hủy vé máy bay (loaiDichVu === 1)
      if (loaiDichVu !== 1) {
        Alert.alert(
          "Thông báo",
          "Chức năng hủy chỉ áp dụng cho vé máy bay",
          [{ text: "OK" }]
        );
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
        Alert.alert(
          "Thông báo",
          response.message || "Không thể hủy vé. Vui lòng thử lại sau.",
          [{ text: "OK" }]
        );
      }
    } catch (error: any) {
      console.error("❌ Lỗi khi hủy vé:", error);
      const errorMessage = error?.response?.data?.message || error?.message || "Đã xảy ra lỗi khi hủy vé";
      Alert.alert(
        "Lỗi",
        errorMessage,
        [{ text: "OK" }]
      );
    } finally {
      setIsCancelling(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Đang tải thông tin...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Không có dữ liệu</Text>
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
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chi tiết dịch vụ</Text>
      </View>

      <View style={styles.content}>
        {/* Thông tin cơ bản */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin đặt chỗ</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Mã đặt chỗ:</Text>
            <Text style={styles.value}>{data.id || "-"}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Ngày đặt:</Text>
            <Text style={styles.value}>{formatDate(data.ngayDat)}</Text>
          </View>
        </View>

        {/* Thông tin chuyến bay */}
        {loaiDichVu === 1 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Thông tin chuyến bay</Text>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Điểm đi:</Text>
              <Text style={styles.value}>{data.diemDi || "-"}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Điểm đến:</Text>
              <Text style={styles.value}>{data.diemDen || "-"}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Thời gian khởi hành:</Text>
              <Text style={styles.value}>
                {formatDateTimeByAirport(
                  data.thoiGianBatDau || (data as any).ThoiGianBatDau, 
                  data.maSanBayDi || (data as any).MaSanBayDi
                )}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Thời gian đến:</Text>
              <Text style={styles.value}>
                {formatDateTimeByAirport(
                  data.thoiGianKetThuc || (data as any).ThoiGianKetThuc, 
                  data.maSanBayDen || (data as any).MaSanBayDen
                )}
              </Text>
            </View>
          </View>
        )}

        {/* Nút hành động - nằm ngang */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary, { marginRight: 6 }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.buttonSecondaryText}>Quay lại</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button, 
              styles.buttonDanger, 
              { marginLeft: 6 },
              (!canCancel() || isCancelling) && styles.buttonDisabled
            ]}
            onPress={() => setShowCancelModal(true)}
            disabled={!canCancel() || isCancelling}
          >
            <Text style={[
              styles.buttonText,
              (!canCancel() || isCancelling) && styles.buttonTextDisabled
            ]}>
              Hủy vé
            </Text>
          </TouchableOpacity>
        </View>
      </View>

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
            <Text style={styles.modalTitle}>Xác nhận hủy vé</Text>
            
            <Text style={styles.modalSubtitle}>
              Vui lòng nhập lý do hủy vé của bạn
            </Text>

            <TextInput
              style={styles.reasonInput}
              placeholder="Nhập lý do hủy vé..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              value={cancelReason}
              onChangeText={setCancelReason}
              editable={!isCancelling}
            />

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel, { marginRight: 6 }]}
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
                  { marginLeft: 6 },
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
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#E53E3E",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#4A90E2",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  container: {
    flexGrow: 1,
    backgroundColor: "#F8FAFF",
  },
  header: {
    backgroundColor: "#4A90E2",
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  content: {
    padding: 20,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: "#4A90E2",
    paddingBottom: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  label: {
    fontSize: 15,
    color: "#64748b",
    fontWeight: "500",
    flex: 1,
  },
  value: {
    fontSize: 15,
    color: "#1e293b",
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },
  buttonRow: {
    flexDirection: "row",
    marginTop: 8,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonSecondary: {
    backgroundColor: "#E2E8F0",
  },
  buttonDanger: {
    backgroundColor: "#EF4444",
  },
  buttonDisabled: {
    backgroundColor: "#CBD5E1",
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  buttonTextDisabled: {
    color: "#94A3B8",
  },
  buttonSecondaryText: {
    color: "#475569",
    fontSize: 16,
    fontWeight: "700",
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
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 8,
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 20,
    textAlign: "center",
  },
  reasonInput: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: "#1e293b",
    backgroundColor: "#F8FAFC",
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 20,
  },
  modalButtonRow: {
    flexDirection: "row",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  modalButtonCancel: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  modalButtonConfirm: {
    backgroundColor: "#EF4444",
  },
  modalButtonDisabled: {
    backgroundColor: "#CBD5E1",
    opacity: 0.6,
  },
  modalButtonCancelText: {
    color: "#475569",
    fontSize: 16,
    fontWeight: "600",
  },
  modalButtonConfirmText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});

export default ChiTietDichVuScreen;

