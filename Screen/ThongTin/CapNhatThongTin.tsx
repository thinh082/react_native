import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
  Modal,
  FlatList,
  KeyboardAvoidingView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import GioiTinhData from "../../data/GioiTinh.json";
import QuocTichData from "../../data/QuocTich.json";
import tinhData from "../../data/Tinh.json";
import quanData from "../../data/Quan.json";
import phuongData from "../../data/Phuong.json";
import {
  CapNhatThongTinHandle,
  ThongTinCapNhat,
} from "../../services/thongtin";
import { ShowToast } from "../../utils/ToastMessage";

const CapNhatThongTin: React.FC = () => {
  const navigation = useNavigation();
  const [ten, setTen] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // ID values
  const [thanhpho, setThanhPho] = useState("");
  const [quan, setQuan] = useState("");
  const [phuong, setPhuong] = useState("");
  const [quocTich, setQuocTich] = useState("");
  const [gioiTinh, setGioiTinh] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Modal visibility states
  const [showGioiTinh, setShowGioiTinh] = useState(false);
  const [showThanhPho, setShowThanhPho] = useState(false);
  const [showQuan, setShowQuan] = useState(false);
  const [showPhuong, setShowPhuong] = useState(false);
  const [showQuocTich, setShowQuocTich] = useState(false);

  // Filtered data
  const filteredQuan = quanData.filter((q) => q.idTinh === thanhpho);
  const filteredPhuong = phuongData.filter((p) => p.idQuan === quan);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchData = async () => {
        try {
          setLoading(true);
          const res = await ThongTinCapNhat();
          if (isActive && res.data) {
            setTen(res.data.tenKh || "");
            setPhone(res.data.soDienThoai || "");
            setAddress(res.data.soNha || "");
            setEmail(res.data.email || "");
            setPhuong(res.data.idPhuong ? res.data.idPhuong.toString() : "");
            setQuan(res.data.idQuan ? res.data.idQuan.toString() : "");
            setThanhPho(res.data.idTinh ? res.data.idTinh.toString() : "");
            setQuocTich(res.data.idQuocTich ? res.data.idQuocTich.toString() : "");
            setGioiTinh(res.data.gioiTinh ? res.data.gioiTinh.toString() : "");
          }
        } catch (error) {
          console.log(error);
        } finally {
          if (isActive) setLoading(false);
        }
      };

      fetchData();

      return () => {
        isActive = false;
      };
    }, [])
  );

  const FuncCapNhatThongTin = async () => {
    if (!ten || !email || !phone) {
      ShowToast(400, "Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    try {
      setSubmitting(true);
      const res = await CapNhatThongTinHandle({
        tenKh: ten,
        email: email,
        soDienThoai: phone,
        soNha: address,
        idPhuong: phuong,
        idQuan: quan,
        idTinh: thanhpho,
        gioiTinh: gioiTinh,
        idQuocTich: quocTich,
      });

      if (res.statusCode === 200) {
        ShowToast(200, "Cập nhật thông tin thành công");
        navigation.goBack();
      } else {
        ShowToast(res.statusCode, res.message || "Cập nhật thất bại");
      }
    } catch (error) {
      ShowToast(500, "Đã có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  };

  // Helper to get label from ID
  const getLabel = (data: any[], id: string) => {
    const item = data.find(i => i.id.toString() === id.toString());
    return item ? item.ten : "";
  };

  // Reusable Modal Component
  const SelectionModal = ({
    visible,
    onClose,
    title,
    data,
    onSelect,
    searchable = false
  }: any) => {
    const [localSearch, setLocalSearch] = useState("");

    const displayData = searchable && localSearch
      ? data.filter((item: any) => item.ten.toLowerCase().includes(localSearch.toLowerCase()))
      : data;

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{title}</Text>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {searchable && (
              <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color="#94a3b8" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Tìm kiếm..."
                  value={localSearch}
                  onChangeText={setLocalSearch}
                />
              </View>
            )}

            <FlatList
              data={displayData}
              keyExtractor={(item) => item.id.toString()}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    onSelect(item.id.toString());
                    onClose();
                    setLocalSearch("");
                  }}
                >
                  <Text style={styles.modalItemText}>{item.ten}</Text>
                  <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>Không tìm thấy dữ liệu</Text>
              }
            />
          </View>
        </View>
      </Modal>
    );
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
          <Text style={styles.headerTitle}>Cập nhật thông tin</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.contentContainer}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Personal Info Section */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Họ và tên</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={ten}
                  onChangeText={setTen}
                  placeholder="Nhập họ và tên"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Nhập email"
                  keyboardType="email-address"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Số điện thoại</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="call-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Nhập số điện thoại"
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Giới tính</Text>
              <TouchableOpacity
                style={styles.selectButton}
                onPress={() => setShowGioiTinh(true)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="people-outline" size={20} color="#64748b" style={styles.inputIcon} />
                  <Text style={[styles.selectText, !gioiTinh && styles.placeholderText]}>
                    {gioiTinh ? getLabel(GioiTinhData, gioiTinh) : "Chọn giới tính"}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Quốc tịch</Text>
              <TouchableOpacity
                style={styles.selectButton}
                onPress={() => setShowQuocTich(true)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="flag-outline" size={20} color="#64748b" style={styles.inputIcon} />
                  <Text style={[styles.selectText, !quocTich && styles.placeholderText]}>
                    {quocTich ? getLabel(QuocTichData, quocTich) : "Chọn quốc tịch"}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Address Section */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Địa chỉ liên hệ</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tỉnh / Thành phố</Text>
              <TouchableOpacity
                style={styles.selectButton}
                onPress={() => setShowThanhPho(true)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="map-outline" size={20} color="#64748b" style={styles.inputIcon} />
                  <Text style={[styles.selectText, !thanhpho && styles.placeholderText]}>
                    {thanhpho ? getLabel(tinhData, thanhpho) : "Chọn Tỉnh / Thành phố"}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Quận / Huyện</Text>
              <TouchableOpacity
                style={[styles.selectButton, !thanhpho && styles.disabledButton]}
                onPress={() => thanhpho && setShowQuan(true)}
                disabled={!thanhpho}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="business-outline" size={20} color="#64748b" style={styles.inputIcon} />
                  <Text style={[styles.selectText, !quan && styles.placeholderText]}>
                    {quan ? getLabel(quanData, quan) : "Chọn Quận / Huyện"}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phường / Xã</Text>
              <TouchableOpacity
                style={[styles.selectButton, !quan && styles.disabledButton]}
                onPress={() => quan && setShowPhuong(true)}
                disabled={!quan}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="location-outline" size={20} color="#64748b" style={styles.inputIcon} />
                  <Text style={[styles.selectText, !phuong && styles.placeholderText]}>
                    {phuong ? getLabel(phuongData, phuong) : "Chọn Phường / Xã"}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Số nhà, tên đường</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="home-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Nhập số nhà, tên đường"
                />
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={FuncCapNhatThongTin}
            disabled={submitting}
          >
            <LinearGradient
              colors={["#4c669f", "#3b5998"]}
              style={styles.submitGradient}
            >
              {submitting ? (
                <Text style={styles.submitText}>Đang xử lý...</Text>
              ) : (
                <Text style={styles.submitText}>Lưu thay đổi</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modals */}
      <SelectionModal
        visible={showGioiTinh}
        onClose={() => setShowGioiTinh(false)}
        title="Chọn giới tính"
        data={GioiTinhData}
        onSelect={setGioiTinh}
      />
      <SelectionModal
        visible={showQuocTich}
        onClose={() => setShowQuocTich(false)}
        title="Chọn quốc tịch"
        data={QuocTichData}
        onSelect={setQuocTich}
        searchable
      />
      <SelectionModal
        visible={showThanhPho}
        onClose={() => setShowThanhPho(false)}
        title="Chọn Tỉnh / Thành phố"
        data={tinhData}
        onSelect={(id: string) => {
          setThanhPho(id);
          setQuan("");
          setPhuong("");
        }}
        searchable
      />
      <SelectionModal
        visible={showQuan}
        onClose={() => setShowQuan(false)}
        title="Chọn Quận / Huyện"
        data={filteredQuan}
        onSelect={(id: string) => {
          setQuan(id);
          setPhuong("");
        }}
        searchable
      />
      <SelectionModal
        visible={showPhuong}
        onClose={() => setShowPhuong(false)}
        title="Chọn Phường / Xã"
        data={filteredPhuong}
        onSelect={setPhuong}
        searchable
      />
    </View>
  );
};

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
    padding: 20,
  },
  sectionContainer: {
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 8,
    fontWeight: "500",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
    backgroundColor: "#f8fafc",
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#0f172a",
  },
  selectButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
    backgroundColor: "#f8fafc",
  },
  disabledButton: {
    opacity: 0.6,
    backgroundColor: "#f1f5f9",
  },
  selectText: {
    fontSize: 16,
    color: "#0f172a",
  },
  placeholderText: {
    color: "#94a3b8",
  },
  submitButton: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 10,
    shadowColor: "#4c669f",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  submitGradient: {
    paddingVertical: 16,
    alignItems: "center",
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    height: "80%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: "#0f172a",
  },
  modalItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  modalItemText: {
    fontSize: 16,
    color: "#334155",
  },
  emptyText: {
    textAlign: "center",
    color: "#94a3b8",
    marginTop: 20,
    fontStyle: "italic",
  },
});

export default CapNhatThongTin;
