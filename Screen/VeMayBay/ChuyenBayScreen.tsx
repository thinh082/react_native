import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { FlightStackParamList } from "../../Types/NavigationTypes";
import { useNavigation } from "@react-navigation/native";
import SanBayData from "../../data/SanBay.json";
import HangBayData from "../../data/HangBay.json";
import TienNghiData from "../../data/TienNghi.json";
type LoginNavprop = NativeStackNavigationProp<FlightStackParamList, "Test">;
export default function ChuyenBayScreen() {
  const navigation = useNavigation<LoginNavprop>();
  const [hangVe, setHangVe] = useState("Phổ thông");
  const [diemDi, setDiemDi] = useState("SGN");
  const [diemDen, setDiemDen] = useState("HAN");
  const [ngayDi, setNgayDi] = useState(new Date());
  const [ngayDen, setNgayDen] = useState(new Date());
  const [showPickerDi, setShowPickerDi] = useState(false);
  const [showPickerDen, setShowPickerDen] = useState(false);
  const [hanhKhach, setHanhKhach] = useState("1 hành khách");
  const [hangBay, setHangBay] = useState("1"); // Mặc định chọn Vietnam Airlines
  const [giaMin, setGiaMin] = useState(0);
  const [giaMax, setGiaMax] = useState(10000000); // Giá max mặc định
  const [selectedTienNghi, setSelectedTienNghi] = useState<string[]>([]);
  const [showTienNghiDropdown, setShowTienNghiDropdown] = useState(false);

  // Hàm đổi chỗ điểm đi và điểm đến
  const swapAirports = () => {
    const temp = diemDi;
    setDiemDi(diemDen);
    setDiemDen(temp);
  };

  const getAirportName = (code: string) => {
    const airport = SanBayData.find(item => item.Ma === code);
    return airport ? airport.Ten : code;
  };

  // Hàm format ngày theo định dạng dd-MM-yyyy
  const formatDate = (date: Date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Hàm xử lý chọn/bỏ chọn tiện nghi
  const toggleTienNghi = (id: string) => {
    setSelectedTienNghi(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Hàm lấy chuỗi ID tiện nghi đã chọn
  const getTienNghiString = () => {
    return selectedTienNghi.length > 0 ? selectedTienNghi.join(',') : '';
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Chuyến bay của tôi</Text>
          <Text style={styles.headerSubtitle}>Chọn điểm đến bạn muốn</Text>
        </View>
        <Ionicons name="notifications-outline" size={22} color="#fff" />
      </View>

      {/* Hạng vé */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="airplane-outline" size={20} color="#3b82f6" />
          <Text style={styles.cardLabel}>Hạng vé</Text>
        </View>
        <Picker
          selectedValue={hangVe}
          onValueChange={(val) => setHangVe(val)}
          style={styles.picker}
        >
          <Picker.Item label="Phổ thông" value="Phổ thông" />
          <Picker.Item label="Thương gia" value="Thương gia" />
          <Picker.Item label="Hạng nhất" value="Hạng nhất" />
        </Picker>
      </View>

      {/* Hãng bay */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="airplane-outline" size={20} color="#f97316" />
          <Text style={styles.cardLabel}>Hãng bay</Text>
        </View>
        <Picker
          selectedValue={hangBay}
          onValueChange={(val) => setHangBay(val)}
          style={styles.picker}
        >
          {HangBayData.map((airline) => (
            <Picker.Item 
              key={airline.id} 
              label={airline.ten} 
              value={airline.id} 
            />
          ))}
        </Picker>
      </View>

      {/* Nơi đi - nơi đến */}
      <View style={styles.card}>
        <View style={styles.row}>
          <Ionicons name="airplane-outline" size={20} color="#f97316" />
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={diemDi}
              onValueChange={(val) => setDiemDi(val)}
              style={styles.airportPicker}
            >
              {SanBayData.map((airport) => (
                <Picker.Item 
                  key={airport.Ma} 
                  label={airport.Ten} 
                  value={airport.Ma} 
                />
              ))}
            </Picker>
          </View>
        </View>

        <TouchableOpacity style={styles.swapContainer} onPress={swapAirports}>
          <Ionicons name="swap-vertical" size={22} color="#3b82f6" />
        </TouchableOpacity>

        <View style={styles.row}>
          <Ionicons name="airplane-sharp" size={20} color="#3b82f6" />
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={diemDen}
              onValueChange={(val) => setDiemDen(val)}
              style={styles.airportPicker}
            >
              {SanBayData.map((airport) => (
                <Picker.Item 
                  key={airport.Ma} 
                  label={airport.Ten} 
                  value={airport.Ma} 
                />
              ))}
            </Picker>
          </View>
        </View>
      </View>   

      {/* Giá tối thiểu và tối đa */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="cash-outline" size={20} color="#10b981" />
          <Text style={styles.cardLabel}>Khoảng giá (VNĐ)</Text>
        </View>
        <View style={styles.priceRow}>
          <View style={styles.priceInputContainer}>
            <Text style={styles.priceLabel}>Giá tối thiểu</Text>
            <TextInput
              style={styles.priceInput}
              placeholder="0"
              keyboardType="numeric"
              value={giaMin.toString()}
              onChangeText={(text) => {
                const value = parseInt(text) || 0;
                if (value >= 0) {
                  setGiaMin(value);
                } else {
                  Alert.alert("Thông báo", "Giá tối thiểu phải lớn hơn hoặc bằng 0");
                }
              }}
            />
          </View>
          <View style={[styles.priceInputContainer, styles.priceInputContainerLast]}>
            <Text style={styles.priceLabel}>Giá tối đa</Text>
            <TextInput
              style={styles.priceInput}
              placeholder="50000000"
              keyboardType="numeric"
              value={giaMax.toString()}
              onChangeText={(text) => {
                const value = parseInt(text) || 50000000;
                if (value <= 50000000) {
                  setGiaMax(value);
                } else {
                  Alert.alert("Thông báo", "Giá tối đa không được vượt quá 50 triệu");
                }
              }}
            />
          </View>
        </View>
      </View>

      {/* Tiện nghi */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="star-outline" size={20} color="#8b5cf6" />
          <Text style={styles.cardLabel}>Tiện nghi</Text>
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
          <ScrollView 
            style={styles.dropdownList}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={false}
          >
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
                      selectedTienNghi.includes(tienNghi.id) && styles.checkboxChecked,
                    ]}
                  >
                    {selectedTienNghi.includes(tienNghi.id) && (
                      <Ionicons name="checkmark" size={16} color="#fff" />
                    )}
                  </View>
                  <Text style={styles.dropdownItemText}>{tienNghi.ten}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Hành khách
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="person-outline" size={20} color="#f97316" />
          <Text style={styles.cardLabel}>Hành khách</Text>
        </View>
        <Picker
          selectedValue={hanhKhach}
          onValueChange={(val) => setHanhKhach(val)}
          style={styles.picker}
        >
          <Picker.Item label="1 hành khách" value="1 hành khách" />
          <Picker.Item label="2 hành khách" value="2 hành khách" />
          <Picker.Item label="3 hành khách" value="3 hành khách" />
        </Picker>
      </View> */}

      {/* Nút tìm kiếm */}
      <TouchableOpacity
        style={styles.searchButton}
        onPress={() => {
          // Chuyển đổi hạng vé thành IdLoaiVe
          const idLoaiVe = hangVe === "Phổ thông" ? 1 : hangVe === "Thương gia" ? 3 : 4;
          // Lấy chuỗi ID tiện nghi đã chọn
          const idTienNghiString = getTienNghiString();

          navigation.navigate("Test2", {
            IdLoaiVe: idLoaiVe,
            IdHangBay: parseInt(hangBay),
            MaSanBayDi: diemDi,
            MaSanBayDen: diemDen,
            NgayDi: formatDate(ngayDi),
            GiaMin: giaMin,
            GiaMax: giaMax,
            idTienNghi: idTienNghiString
          });
        }}
      >
        <Text style={styles.searchText}>Tìm chuyến bay</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    backgroundColor: "#3b82f6",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  headerSubtitle: {
    color: "#e0e7ff",
    fontSize: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginHorizontal: 15,
    marginTop: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  cardLabel: {
    marginLeft: 8,
    fontWeight: "500",
    color: "#374151",
  },
  picker: {
    marginTop: -10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 6,
  },
  swapContainer: {
    alignItems: "center",
    paddingVertical: 5,
  },
  pickerContainer: {
    flex: 1,
    marginLeft: 10,
  },
  airportPicker: {
    marginTop: -10,
    marginBottom: -10,
  },
  input: {
    marginLeft: 10,
    borderBottomWidth: 0.5,
    borderColor: "#ddd",
    flex: 1,
    paddingVertical: 2,
    color: "#111",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dateBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9fafb",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flex: 1,
    marginHorizontal: 5,
  },
  dateText: {
    marginLeft: 8,
    fontWeight: "600",
    color: "#1e293b",
    fontSize: 12,
  },
  searchButton: {
    backgroundColor: "#3b82f6",
    marginHorizontal: 15,
    marginTop: 30,
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: "center",
    shadowColor: "#3b82f6",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  searchText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  priceInputContainer: {
    flex: 1,
    marginRight: 7.5,
  },
  priceInputContainerLast: {
    marginRight: 0,
    marginLeft: 7.5,
  },
  priceLabel: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 5,
    fontWeight: "500",
  },
  priceInput: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#f9fafb",
    color: "#111827",
  },
  dropdownButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#f9fafb",
    marginTop: 10,
  },
  dropdownButtonText: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "500",
  },
  dropdownList: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    backgroundColor: "#fff",
    maxHeight: 200,
    overflow: "hidden",
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: "#d1d5db",
    borderRadius: 4,
    marginRight: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  checkboxChecked: {
    backgroundColor: "#3b82f6",
    borderColor: "#3b82f6",
  },
  dropdownItemText: {
    fontSize: 14,
    color: "#374151",
  }
});

