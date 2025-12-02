import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
  Platform,
  StatusBar,
  KeyboardAvoidingView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import QuocTichData from "../../data/QuocTich.json";
import NoiCapPassportData from "../../data/NoiCapPassport.json";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  CapNhatPassportHandle,
  ThongTinPassportHandle,
} from "../../services/thongtin";
import { ShowToast } from "../../utils/ToastMessage";
import { useNavigation } from "@react-navigation/native";

export default function PassportCard() {
  const navigation = useNavigation();
  const [soPassport, setSoPassport] = useState("");
  const [tenTrenPassport, setTenTrenPassport] = useState("");
  const [quocTich, setQuocTich] = useState("Việt Nam");
  const [ngayCap, setNgayCap] = useState<Date | null>(null);
  const [noiCap, setNoiCap] = useState<string>("");
  const [ngayHetHan, setNgayHetHan] = useState<Date | null>(null);
  const [showPickerCap, setShowPickerCap] = useState(false);
  const [showPickerHetHan, setShowPickerHetHan] = useState(false);
  const [loaiPassport, setLoaiPassport] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const screenWidth = Dimensions.get("window").width;

  // Modal states for dropdowns
  const [showQuocTichModal, setShowQuocTichModal] = useState(false);
  const [showNoiCapModal, setShowNoiCapModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadPassport = async () => {
      try {
        const res = await ThongTinPassportHandle();
        if (res.statusCode === 200 && res.data) {
          const d = res.data as any;
          setSoPassport(d.SoPassport || d.soPassport || "");
          setTenTrenPassport(d.TenTrenPassport || d.tenTrenPassport || "");
          setQuocTich(d.QuocTich || d.quocTich || "Việt Nam");
          setNoiCap(d.NoiCap || d.noiCap || "");
          setLoaiPassport(d.LoaiPassport || d.loaiPassport || "");
          setGhiChu(d.GhiChu || d.ghiChu || "");
          const ngayCapRaw = d.NgayCap || d.ngayCap;
          if (ngayCapRaw) {
            const nc = new Date(ngayCapRaw);
            if (!isNaN(nc.getTime())) setNgayCap(nc);
          }
          const ngayHetHanRaw = d.NgayHetHan || d.ngayHetHan;
          if (ngayHetHanRaw) {
            const nhh = new Date(ngayHetHanRaw);
            if (!isNaN(nhh.getTime())) setNgayHetHan(nhh);
          }
        } else {
          // ShowToast(res.statusCode, res.message || "Không tải được thông tin passport");
        }
      } catch (e: any) {
        // ShowToast(500, e?.message || "Lỗi tải thông tin passport");
      }
    };
    loadPassport();
  }, []);

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return `${date.getDate().toString().padStart(2, "0")}/${(
      date.getMonth() + 1
    )
      .toString()
      .padStart(2, "0")}/${date.getFullYear()}`;
  };

  const handleUpdate = async () => {
    try {
      // Validate: Ngày hết hạn phải >= 5 năm kể từ ngày cấp
      if (ngayCap && ngayHetHan) {
        const minExpiry = new Date(ngayCap);
        minExpiry.setFullYear(minExpiry.getFullYear() + 5);
        if (ngayHetHan < minExpiry) {
          ShowToast(
            400,
            "Ngày hết hạn không hợp lệ. Phải tối thiểu 5 năm kể từ ngày cấp."
          );
          return;
        }
      }
      const res = await CapNhatPassportHandle({
        SoPassport: soPassport,
        TenTrenPassport: tenTrenPassport,
        NoiCap: noiCap,
        NgayCap: ngayCap ?? undefined,
        NgayHetHan: ngayHetHan ?? undefined,
        QuocTich: quocTich,
        LoaiPassport: loaiPassport,
        GhiChu: ghiChu,
      });
      ShowToast(res.statusCode, res.message);
    } catch (e: any) {
      ShowToast(500, e?.message || "Lỗi cập nhật hộ chiếu");
    }
  };

  // Filtered data for modals
  const filteredQuocTich = QuocTichData.filter((item) =>
    item.ten.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredNoiCap = NoiCapPassportData.filter((item) =>
    item.ten.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderDropdownModal = (
    visible: boolean,
    onClose: () => void,
    data: any[],
    onSelect: (val: string) => void,
    title: string
  ) => (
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
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#666" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <FlatList
            data={data}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.modalItem}
                onPress={() => {
                  onSelect(item.ten);
                  onClose();
                  setSearchQuery("");
                }}
              >
                <Text style={styles.modalItemText}>{item.ten}</Text>
                {((title === "Chọn Quốc tịch" && quocTich === item.ten) ||
                  (title === "Chọn Nơi cấp" && noiCap === item.ten)) && (
                    <Ionicons name="checkmark" size={20} color="#4c669f" />
                  )}
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );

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
          <Text style={styles.headerTitle}>Cập nhật Hộ chiếu</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Passport Preview Card */}
          <LinearGradient
            colors={["#104E8B", "#003366"]} // Dark blue for passport look
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.passportCard}
          >
            <View style={styles.passportHeader}>
              <View style={styles.emblemContainer}>
                {/* Placeholder for emblem */}
                <View style={styles.emblemCircle}>
                  <Text style={styles.emblemText}>VN</Text>
                </View>
              </View>
              <Text style={styles.passportTitle}>HỘ CHIẾU / PASSPORT</Text>
            </View>

            <View style={styles.passportBody}>
              <Image
                source={require("../../assets/user.png")}
                style={styles.avatar}
              />
              <View style={styles.passportInfo}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Số / No:</Text>
                  <Text style={styles.infoValue}>{soPassport || "--------"}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Họ tên / Name:</Text>
                  <Text style={styles.infoValue}>{tenTrenPassport || "--------"}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Quốc tịch / Nationality:</Text>
                  <Text style={styles.infoValue}>{quocTich}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Hết hạn / Date of expiry:</Text>
                  <Text style={styles.infoValue}>{formatDate(ngayHetHan) || "--/--/----"}</Text>
                </View>
              </View>
            </View>
          </LinearGradient>

          {/* Form Container */}
          <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>Thông tin chi tiết</Text>

            {/* Số hộ chiếu */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Số hộ chiếu</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="card-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Nhập số hộ chiếu"
                  value={soPassport}
                  onChangeText={setSoPassport}
                  placeholderTextColor="#999"
                />
              </View>
            </View>

            {/* Tên trên hộ chiếu */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tên trên hộ chiếu</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Nhập tên đầy đủ"
                  value={tenTrenPassport}
                  onChangeText={setTenTrenPassport}
                  placeholderTextColor="#999"
                  autoCapitalize="characters"
                />
              </View>
            </View>

            {/* Quốc tịch */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Quốc tịch</Text>
              <TouchableOpacity
                style={styles.inputWrapper}
                onPress={() => {
                  setSearchQuery("");
                  setShowQuocTichModal(true);
                }}
              >
                <Ionicons name="flag-outline" size={20} color="#666" style={styles.inputIcon} />
                <Text style={[styles.inputText, !quocTich && styles.placeholderText]}>
                  {quocTich || "Chọn quốc tịch"}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#666" style={{ marginLeft: 'auto' }} />
              </TouchableOpacity>
            </View>

            {/* Ngày cấp & Ngày hết hạn Row */}
            <View style={styles.rowContainer}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Ngày cấp</Text>
                <TouchableOpacity
                  style={styles.inputWrapper}
                  onPress={() => setShowPickerCap(true)}
                >
                  <Ionicons name="calendar-outline" size={20} color="#666" style={styles.inputIcon} />
                  <Text style={[styles.inputText, !ngayCap && styles.placeholderText]}>
                    {formatDate(ngayCap) || "Chọn ngày"}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Ngày hết hạn</Text>
                <TouchableOpacity
                  style={styles.inputWrapper}
                  onPress={() => setShowPickerHetHan(true)}
                >
                  <Ionicons name="calendar-outline" size={20} color="#666" style={styles.inputIcon} />
                  <Text style={[styles.inputText, !ngayHetHan && styles.placeholderText]}>
                    {formatDate(ngayHetHan) || "Chọn ngày"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Nơi cấp */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nơi cấp</Text>
              <TouchableOpacity
                style={styles.inputWrapper}
                onPress={() => {
                  setSearchQuery("");
                  setShowNoiCapModal(true);
                }}
              >
                <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
                <Text style={[styles.inputText, !noiCap && styles.placeholderText]}>
                  {noiCap || "Chọn nơi cấp"}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#666" style={{ marginLeft: 'auto' }} />
              </TouchableOpacity>
            </View>

            {/* Loại hộ chiếu */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Loại hộ chiếu</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="document-text-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: Phổ thông"
                  value={loaiPassport}
                  onChangeText={setLoaiPassport}
                  placeholderTextColor="#999"
                />
              </View>
            </View>

            {/* Ghi chú */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Ghi chú</Text>
              <View style={[styles.inputWrapper, { height: 80, alignItems: 'flex-start', paddingTop: 10 }]}>
                <Ionicons name="create-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { height: 60, textAlignVertical: 'top' }]}
                  placeholder="Nhập ghi chú thêm..."
                  value={ghiChu}
                  onChangeText={setGhiChu}
                  placeholderTextColor="#999"
                  multiline
                />
              </View>
            </View>

            {/* Update Button */}
            <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
              <LinearGradient
                colors={["#4c669f", "#3b5998"]}
                style={styles.updateButtonGradient}
              >
                <Text style={styles.updateButtonText}>Cập nhật Hộ chiếu</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Date Pickers */}
      {showPickerCap && (
        <DateTimePicker
          value={ngayCap ?? new Date()}
          mode="date"
          display="default"
          onChange={(e, selectedDate) => {
            setShowPickerCap(false);
            if (selectedDate) setNgayCap(selectedDate);
          }}
        />
      )}
      {showPickerHetHan && (
        <DateTimePicker
          value={ngayHetHan ?? new Date()}
          mode="date"
          display="default"
          onChange={(e, selectedDate) => {
            setShowPickerHetHan(false);
            if (selectedDate) setNgayHetHan(selectedDate);
          }}
        />
      )}

      {/* Modals */}
      {renderDropdownModal(
        showQuocTichModal,
        () => setShowQuocTichModal(false),
        filteredQuocTich,
        setQuocTich,
        "Chọn Quốc tịch"
      )}
      {renderDropdownModal(
        showNoiCapModal,
        () => setShowNoiCapModal(false),
        filteredNoiCap,
        setNoiCap,
        "Chọn Nơi cấp"
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  headerGradient: {
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight! + 10 : 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  passportCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  passportHeader: {
    alignItems: "center",
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.2)",
    paddingBottom: 10,
  },
  emblemContainer: {
    marginBottom: 5,
  },
  emblemCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,215,0,0.2)", // Gold tint
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  emblemText: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 14,
  },
  passportTitle: {
    color: "#FFD700", // Gold
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  passportBody: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 80,
    height: 100,
    borderRadius: 8,
    backgroundColor: "#fff",
    marginRight: 15,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  passportInfo: {
    flex: 1,
  },
  infoRow: {
    marginBottom: 6,
  },
  infoLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 10,
    marginBottom: 1,
  },
  infoValue: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  formContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 14,
    color: "#4b5563",
    marginBottom: 8,
    fontWeight: "500",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
    backgroundColor: "#f9fafb",
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#1f2937",
    height: "100%",
  },
  inputText: {
    fontSize: 15,
    color: "#1f2937",
  },
  placeholderText: {
    color: "#999",
  },
  updateButton: {
    marginTop: 20,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#4c669f",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  updateButtonGradient: {
    paddingVertical: 15,
    alignItems: "center",
  },
  updateButtonText: {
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
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: "70%",
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#333",
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  modalItemText: {
    fontSize: 16,
    color: "#333",
  },
});
