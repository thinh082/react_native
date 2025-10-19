import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Picker } from "@react-native-picker/picker";
import GioiTinhData from "../../data/GioiTinh.json";
import QuocTichData from "../../data/QuocTich.json";

export default function PassportCard() {
  const [soHocChieu, setSoHocChieu] = useState("");
  const [hoTen, setHoTen] = useState("");
  const [gioiTinh, setGioiTinh] = useState("");
  const [quocTich, setQuocTich] = useState("Việt Nam");
  const [ngaySinh, setNgaySinh] = useState("");
  const [noiSinh, setNoiSinh] = useState("");
  const [ngayCap, setNgayCap] = useState("");
  const [noiCap, setNoiCap] = useState("");
  const [ngayHetHan, setNgayHetHan] = useState("");
  const screenWidth = Dimensions.get("window").width;
  const colWidth = screenWidth / 12;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f2f2f2" }}>
      <View style={styles.container}>
        {/* --- Thẻ Hộ chiếu --- */}
        <LinearGradient
          colors={["#FFD700", "#FFA500"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.card, { width: screenWidth * 0.9 }]}
        >
          <Image
            source={require("../../assets/user.png")}
            style={[styles.avatar, { width: colWidth * 2 }]}
          />

          <View style={[styles.info, { width: colWidth * 10 }]}>
            <Text style={styles.title}>HỘ CHIẾU</Text>
            <Text style={styles.text}>
              Số hộ chiếu: <Text style={styles.bold}>{soHocChieu}</Text>
            </Text>
            <Text style={styles.text}>
              Họ và tên: <Text style={styles.bold}>{hoTen}</Text>
            </Text>
            <Text style={styles.text}>
              Giới tính:{" "}
              <Text style={styles.bold}>
                {GioiTinhData.find((p) => p.id.toString() === gioiTinh)?.ten ||
                  "Không rõ"}
              </Text>
            </Text>
            <Text style={styles.text}>
              Quốc tịch: <Text style={styles.bold}>{quocTich}</Text>
            </Text>
            <Text style={styles.text}>
              Ngày sinh: <Text style={styles.bold}>{ngaySinh}</Text>
            </Text>
            <Text style={styles.text}>
              Nơi sinh: <Text style={styles.bold}>{noiSinh}</Text>
            </Text>
            <Text style={styles.text}>
              Ngày cấp: <Text style={styles.bold}>{ngayCap}</Text>
            </Text>
            <Text style={styles.text}>
              Nơi cấp: <Text style={styles.bold}>{noiCap}</Text>
            </Text>
            <Text style={styles.text}>
              Ngày hết hạn: <Text style={styles.bold}>{ngayHetHan}</Text>
            </Text>
          </View>
        </LinearGradient>

        {/* --- Ô nhập liệu --- */}
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Số hộ chiếu"
            value={soHocChieu}
            onChangeText={setSoHocChieu}
          />
          <TextInput
            style={styles.input}
            placeholder="Họ và tên"
            value={hoTen}
            onChangeText={setHoTen}
          />

          {/* Dropdown Giới tính */}
          <View style={styles.dropdownContainer}>
            <Text style={styles.label}>Giới tính</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={gioiTinh}
                onValueChange={(itemValue) => setGioiTinh(itemValue)}
                style={styles.picker}
              >
                <Picker.Item label="Chọn giới tính" value="" />
                {GioiTinhData.map((item) => (
                  <Picker.Item
                    key={item.id}
                    label={item.ten}
                    value={item.id.toString()}
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Dropdown Quốc tịch */}
          <View style={styles.dropdownContainer}>
            <Text style={styles.label}>Quốc tịch</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={quocTich}
                onValueChange={(itemValue) => setQuocTich(itemValue)}
                style={styles.picker}
              >
                {QuocTichData.map((item) => (
                  <Picker.Item
                    key={item.id}
                    label={item.ten}
                    value={item.ten}
                  />
                ))}
              </Picker>
            </View>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Ngày sinh (DD/MM/YYYY)"
            value={ngaySinh}
            onChangeText={setNgaySinh}
          />
          <TextInput
            style={styles.input}
            placeholder="Nơi sinh"
            value={noiSinh}
            onChangeText={setNoiSinh}
          />
          <TextInput
            style={styles.input}
            placeholder="Ngày cấp (DD/MM/YYYY)"
            value={ngayCap}
            onChangeText={setNgayCap}
          />
          <TextInput
            style={styles.input}
            placeholder="Nơi cấp"
            value={noiCap}
            onChangeText={setNoiCap}
          />
          <TextInput
            style={styles.input}
            placeholder="Ngày hết hạn (DD/MM/YYYY)"
            value={ngayHetHan}
            onChangeText={setNgayHetHan}
          />

          {/* Nút cập nhật */}
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Cập nhật Hộ chiếu</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    paddingVertical: 20,
    backgroundColor: "#f2f2f2",
  },
  card: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    marginBottom: 20,
  },
  avatar: {
    aspectRatio: 3 / 4,
    borderRadius: 8,
    resizeMode: "cover",
    marginRight: 14,
    backgroundColor: "#fff",
  },
  info: {
    flexDirection: "column",
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#B8860B",
    marginBottom: 6,
  },
  text: {
    fontSize: 12,
    color: "#8B4513",
    marginBottom: 2,
  },
  bold: {
    fontWeight: "bold",
    color: "#654321",
  },
  form: {
    width: "90%",
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    fontSize: 14,
  },
  dropdownContainer: {
    marginBottom: 10,
  },
  label: {
    marginBottom: 4,
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  pickerWrapper: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  picker: {
    height: 50,
  },
  button: {
    backgroundColor: "#FF8C00",
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
});
