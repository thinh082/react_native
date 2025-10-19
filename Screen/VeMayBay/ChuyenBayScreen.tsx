import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { FlightStackParamList } from "../../Types/NavigationTypes";
import { useNavigation } from "@react-navigation/native";
type LoginNavprop = NativeStackNavigationProp<FlightStackParamList, "Test">;
export default function ChuyenBayScreen() {
  const navigation = useNavigation<LoginNavprop>();
  const [hangVe, setHangVe] = useState("Phổ thông");
  const [diemDi, setDiemDi] = useState("Sân bay Islamabad");
  const [diemDen, setDiemDen] = useState("Sân bay Lahore");
  const [ngayDi, setNgayDi] = useState(new Date(2025, 2, 10));
  const [ngayDen, setNgayDen] = useState(new Date(2025, 2, 11));
  const [showPickerDi, setShowPickerDi] = useState(false);
  const [showPickerDen, setShowPickerDen] = useState(false);
  const [hanhKhach, setHanhKhach] = useState("1 hành khách");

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

      {/* Nơi đi - nơi đến */}
      <View style={styles.card}>
        <View style={styles.row}>
          <Ionicons name="airplane-outline" size={20} color="#f97316" />
          <TextInput
            style={styles.input}
            value={diemDi}
            onChangeText={setDiemDi}
            placeholder="Nơi khởi hành"
          />
        </View>

        <View style={styles.swapContainer}>
          <Ionicons name="swap-vertical" size={22} color="#aaa" />
        </View>

        <View style={styles.row}>
          <Ionicons name="airplane-sharp" size={20} color="#3b82f6" />
          <TextInput
            style={styles.input}
            value={diemDen}
            onChangeText={setDiemDen}
            placeholder="Điểm đến"
          />
        </View>
      </View>

      {/* Ngày đi / Ngày đến */}
      <View style={[styles.card, styles.rowBetween]}>
        <TouchableOpacity
          style={styles.dateBox}
          onPress={() => setShowPickerDi(true)}
        >
          <Ionicons name="calendar-outline" size={20} color="#3b82f6" />
          <Text style={styles.dateText}>
            {ngayDi.toDateString().toUpperCase()}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dateBox}
          onPress={() => setShowPickerDen(true)}
        >
          <Ionicons name="calendar-outline" size={20} color="#f97316" />
          <Text style={styles.dateText}>
            {ngayDen.toDateString().toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>

      {showPickerDi && (
        <DateTimePicker
          value={ngayDi}
          mode="date"
          display="default"
          onChange={(e, selectedDate) => {
            setShowPickerDi(false);
            if (selectedDate) setNgayDi(selectedDate);
          }}
        />
      )}
      {showPickerDen && (
        <DateTimePicker
          value={ngayDen}
          mode="date"
          display="default"
          onChange={(e, selectedDate) => {
            setShowPickerDen(false);
            if (selectedDate) setNgayDen(selectedDate);
          }}
        />
      )}

      {/* Hành khách */}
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
      </View>

      {/* Nút tìm kiếm */}
      <TouchableOpacity
        style={styles.searchButton}
        onPress={() => navigation.navigate("Test2")}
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
});
