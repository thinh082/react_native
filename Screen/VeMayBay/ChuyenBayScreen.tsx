
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  StatusBar,
  Modal,
  FlatList,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { FlightStackParamList } from "../../Types/NavigationTypes";
import { useNavigation } from "@react-navigation/native";
import SanBayData from "../../data/SanBay.json";
import HangBayData from "../../data/HangBay.json";
import TienNghiData from "../../data/TienNghi.json";
import { LinearGradient } from "expo-linear-gradient";

type LoginNavprop = NativeStackNavigationProp<FlightStackParamList, "Test">;

// Custom Dropdown Component
interface DropdownProps {
  label: string;
  data: { label: string; value: string | number }[];
  selectedValue: string | number;
  onValueChange: (value: any) => void;
  icon?: any;
  iconColor?: string;
}

const CustomDropdown: React.FC<DropdownProps> = ({
  label,
  data,
  selectedValue,
  onValueChange,
  icon,
  iconColor,
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const selectedItem = data.find((item) => item.value == selectedValue);

  return (
    <View style={{ flex: 1 }}>
      <TouchableOpacity
        style={styles.dropdownTrigger}
        onPress={() => setModalVisible(true)}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={iconColor}
            style={{ marginRight: 8 }}
          />
        )}
        <Text style={styles.dropdownValue} numberOfLines={1}>
          {selectedItem ? selectedItem.label : "Chọn"}
        </Text>
        <Ionicons name="chevron-down" size={16} color="#666" />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={data}
              keyExtractor={(item) => item.value.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.modalItem,
                    item.value == selectedValue && styles.modalItemSelected,
                  ]}
                  onPress={() => {
                    onValueChange(item.value);
                    setModalVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalItemText,
                      item.value == selectedValue && styles.modalItemTextSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {item.value == selectedValue && (
                    <Ionicons name="checkmark" size={20} color="#3b82f6" />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default function ChuyenBayScreen() {
  const navigation = useNavigation<LoginNavprop>();
  const [hangVe, setHangVe] = useState("Phổ thông");
  const [diemDi, setDiemDi] = useState("SGN");
  const [diemDen, setDiemDen] = useState("HAN");
  const [ngayDi, setNgayDi] = useState(new Date());
  const [hangBay, setHangBay] = useState("1");
  const [giaMin, setGiaMin] = useState(0);
  const [giaMax, setGiaMax] = useState(10000000);
  const [selectedTienNghi, setSelectedTienNghi] = useState<string[]>([]);
  const [showTienNghiDropdown, setShowTienNghiDropdown] = useState(false);

  const swapAirports = () => {
    const temp = diemDi;
    setDiemDi(diemDen);
    setDiemDen(temp);
  };

  const formatDate = (date: Date) => {
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const toggleTienNghi = (id: string) => {
    setSelectedTienNghi((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const getTienNghiString = () => {
    return selectedTienNghi.length > 0 ? selectedTienNghi.join(",") : "";
  };

  // Prepare data for dropdowns
  const hangVeOptions = [
    { label: "Phổ thông", value: "Phổ thông" },
    { label: "Thương gia", value: "Thương gia" },
    { label: "Hạng nhất", value: "Hạng nhất" },
  ];

  const hangBayOptions = HangBayData.map((hb) => ({
    label: hb.ten,
    value: hb.id,
  }));

  const sanBayOptions = SanBayData.map((sb) => ({
    label: `${sb.Ten} (${sb.Ma})`,
    value: sb.Ma,
  }));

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
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Tìm chuyến bay</Text>
              <Text style={styles.headerSubtitle}>
                Khám phá những điểm đến mới
              </Text>
            </View>
            <View style={{ width: 24 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView
        style={styles.contentContainer}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hạng vé & Hãng bay */}
        <View style={styles.rowContainer}>
          <View style={[styles.card, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.cardLabel}>Hạng vé</Text>
            <CustomDropdown
              label="Chọn hạng vé"
              data={hangVeOptions}
              selectedValue={hangVe}
              onValueChange={setHangVe}
              icon="ticket-outline"
              iconColor="#3b82f6"
            />
          </View>

          <View style={[styles.card, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.cardLabel}>Hãng bay</Text>
            <CustomDropdown
              label="Chọn hãng bay"
              data={hangBayOptions}
              selectedValue={hangBay}
              onValueChange={setHangBay}
              icon="airplane-outline"
              iconColor="#f97316"
            />
          </View>
        </View>

        {/* Nơi đi - nơi đến */}
        <View style={styles.card}>
          <Text style={styles.sectionHeader}>Lịch trình</Text>

          <View style={styles.routeRow}>
            <View style={styles.routeItem}>
              <Text style={styles.routeLabel}>Điểm đi</Text>
              <CustomDropdown
                label="Chọn điểm đi"
                data={sanBayOptions}
                selectedValue={diemDi}
                onValueChange={setDiemDi}
                icon="airplane-outline"
                iconColor="#3b82f6"
              />
            </View>

            <TouchableOpacity style={styles.swapButton} onPress={swapAirports}>
              <LinearGradient
                colors={["#4c669f", "#3b5998"]}
                style={styles.swapGradient}
              >
                <Ionicons name="swap-vertical" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.routeItem}>
              <Text style={styles.routeLabel}>Điểm đến</Text>
              <CustomDropdown
                label="Chọn điểm đến"
                data={sanBayOptions}
                selectedValue={diemDen}
                onValueChange={setDiemDen}
                icon="airplane-sharp"
                iconColor="#f97316"
              />
            </View>
          </View>
        </View>

        {/* Giá vé */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="cash-outline" size={20} color="#10b981" />
            <Text style={styles.cardLabel}>Khoảng giá (VNĐ)</Text>
          </View>
          <View style={styles.priceRow}>
            <View style={styles.priceInputContainer}>
              <Text style={styles.priceLabel}>Từ</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="0"
                keyboardType="numeric"
                value={giaMin.toString()}
                onChangeText={(text) => {
                  const value = parseInt(text) || 0;
                  if (value >= 0) setGiaMin(value);
                }}
              />
            </View>
            <View style={styles.priceSeparator} />
            <View style={styles.priceInputContainer}>
              <Text style={styles.priceLabel}>Đến</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="50000000"
                keyboardType="numeric"
                value={giaMax.toString()}
                onChangeText={(text) => {
                  const value = parseInt(text) || 50000000;
                  if (value <= 50000000) setGiaMax(value);
                }}
              />
            </View>
          </View>
        </View>

        {/* Tiện nghi */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="star-outline" size={20} color="#8b5cf6" />
            <Text style={styles.cardLabel}>Tiện nghi mong muốn</Text>
          </View>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setShowTienNghiDropdown(!showTienNghiDropdown)}
          >
            <Text style={styles.dropdownButtonText}>
              {selectedTienNghi.length > 0
                ? `Đã chọn ${selectedTienNghi.length} tiện nghi`
                : "Chọn tiện nghi"}
            </Text>
            <Ionicons
              name={showTienNghiDropdown ? "chevron-up" : "chevron-down"}
              size={20}
              color="#64748b"
            />
          </TouchableOpacity>
          {showTienNghiDropdown && (
            <View style={styles.dropdownList}>
              {TienNghiData.map((tienNghi) => (
                <TouchableOpacity
                  key={tienNghi.id}
                  style={styles.dropdownItem}
                  onPress={() => toggleTienNghi(tienNghi.id)}
                >
                  <View style={styles.checkboxContainer}>
                    <View
                      style={[
                        styles.checkbox,
                        selectedTienNghi.includes(tienNghi.id) &&
                        styles.checkboxChecked,
                      ]}
                    >
                      {selectedTienNghi.includes(tienNghi.id) && (
                        <Ionicons name="checkmark" size={14} color="#fff" />
                      )}
                    </View>
                    <Text style={styles.dropdownItemText}>{tienNghi.ten}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Nút tìm kiếm */}
        <TouchableOpacity
          style={styles.searchButtonContainer}
          onPress={() => {
            const idLoaiVe =
              hangVe === "Phổ thông" ? 1 : hangVe === "Thương gia" ? 3 : 4;
            const idTienNghiString = getTienNghiString();

            navigation.navigate("Test2", {
              IdLoaiVe: idLoaiVe,
              IdHangBay: parseInt(hangBay),
              MaSanBayDi: diemDi,
              MaSanBayDen: diemDen,
              NgayDi: formatDate(ngayDi),
              GiaMin: giaMin,
              GiaMax: giaMax,
              idTienNghi: idTienNghiString,
            });
          }}
        >
          <LinearGradient
            colors={["#4c669f", "#3b5998", "#192f6a"]}
            style={styles.searchButton}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.searchText}>Tìm chuyến bay</Text>
            <Ionicons
              name="arrow-forward"
              size={20}
              color="#fff"
              style={{ marginLeft: 8 }}
            />
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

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
  },
  backButton: {
    marginRight: 15,
    padding: 5,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#e0e0e0",
  },
  contentContainer: {
    flex: 1,
    padding: 16,
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  cardLabel: {
    marginBottom: 8,
    fontWeight: "600",
    color: "#333",
    fontSize: 14,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  routeRow: {
    flexDirection: "column",
    gap: 15,
  },
  routeItem: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 5,
    marginLeft: 4,
  },
  swapButton: {
    alignSelf: "center",
    marginVertical: -10,
    zIndex: 1,
  },
  swapGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  priceInputContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 5,
  },
  priceInput: {
    backgroundColor: "#f1f3f5",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: "#333",
    fontWeight: "600",
  },
  priceSeparator: {
    width: 10,
    height: 2,
    backgroundColor: "#ccc",
    marginHorizontal: 10,
    marginTop: 15,
  },
  dropdownButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f1f3f5",
    borderRadius: 12,
    padding: 12,
  },
  dropdownButtonText: {
    fontSize: 14,
    color: "#333",
  },
  dropdownList: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#f1f3f5",
    paddingTop: 5,
  },
  dropdownItem: {
    paddingVertical: 10,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#ccc",
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  checkboxChecked: {
    backgroundColor: "#3b82f6",
    borderColor: "#3b82f6",
  },
  dropdownItemText: {
    fontSize: 14,
    color: "#333",
  },
  searchButtonContainer: {
    marginTop: 10,
    marginBottom: 30,
    shadowColor: "#4c669f",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  searchButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 30,
  },
  searchText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  // Custom Dropdown Styles
  dropdownTrigger: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f3f5",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 45,
  },
  dropdownValue: {
    flex: 1,
    fontSize: 14,
    color: "#333",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "70%",
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
  },
  modalItemSelected: {
    backgroundColor: "#f0f9ff",
  },
  modalItemText: {
    fontSize: 16,
    color: "#333",
  },
  modalItemTextSelected: {
    color: "#3b82f6",
    fontWeight: "600",
  },
});
