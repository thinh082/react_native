import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Picker } from "@react-native-picker/picker";
import GioiTinhData from "../../data/GioiTinh.json";
import QuocTichData from "../../data/QuocTich.json";
import { useFocusEffect } from "@react-navigation/native";
import {
  CapNhatCCCDHandle,
  ThongTinCapNhatCCCD,
} from "../../services/thongtin";
import { ShowToast } from "../../utils/ToastMessage";

export default function CCCDCard() {
  const [cccd, setCccd] = useState("");
  const [hoTen, setHoTen] = useState("");
  const [gioiTinh, setGioiTinh] = useState("");
  const [quocTich, setQuocTich] = useState("Việt Nam");
  const [queQuan, setQueQuan] = useState("");
  const [noiThuongTru, setNoiThuongTru] = useState("");
  const [loading, setLoading] = useState(true);
  const screenWidth = Dimensions.get("window").width;
  const colWidth = screenWidth / 12;

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchData = async () => {
        try {
          setLoading(true);
          const res = await ThongTinCapNhatCCCD();
          console.log(res);
          if (isActive) {
            setHoTen(res.data.tenKh);
            setGioiTinh(res.data.gioiTinh.toString());
            setQueQuan(res.data.queQuan);
            setCccd(res.data.soCccd);
            setNoiThuongTru(res.data.noiThuongTru);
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

  // 🟢 Hàm xử lý khi bấm cập nhật
  const handleCapNhat = async () => {
    const res = await CapNhatCCCDHandle({
      soCCCD: cccd,
      tenTrenCCCD: hoTen,
      noiThuongTru: noiThuongTru,
      queQuan: queQuan,
    });
    if (res.statusCode === 200) {
      ShowToast(res.statusCode, res.message);
    } else {
      ShowToast(res.statusCode, res.message);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f2f2f2" }}>
      <View style={styles.container}>
        {/* --- Thẻ CCCD --- */}
        <LinearGradient
          colors={["#66CDAA", "#89CFF0"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.card, { width: screenWidth * 0.9 }]}
        >
          <Image
            source={require("../../assets/user.png")}
            style={[styles.avatar, { width: colWidth * 2 }]}
          />

          <View style={[styles.info, { width: colWidth * 10 }]}>
            <Text style={styles.title}>CĂN CƯỚC CÔNG DÂN</Text>
            <Text style={styles.text}>
              Số CCCD: <Text style={styles.bold}>{cccd}</Text>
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
              Quê quán: <Text style={styles.bold}>{queQuan}</Text>
            </Text>
            <Text style={styles.text}>
              Nơi thường trú: <Text style={styles.bold}>{noiThuongTru}</Text>
            </Text>
          </View>
        </LinearGradient>

        {/* --- Ô nhập liệu --- */}
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Số CCCD"
            value={cccd}
            keyboardType="numeric"
            onChangeText={setCccd}
          />
          <TextInput
            style={styles.input}
            placeholder="Họ và tên"
            value={hoTen}
            onChangeText={setHoTen}
          />

          <TextInput
            style={styles.input}
            placeholder="Quê quán"
            value={queQuan}
            onChangeText={setQueQuan}
          />
          <TextInput
            style={styles.input}
            placeholder="Nơi thường trú"
            value={noiThuongTru}
            onChangeText={setNoiThuongTru}
          />

          {/* 🟢 Nút cập nhật */}
          <TouchableOpacity style={styles.button} onPress={handleCapNhat}>
            <Text style={styles.buttonText}>Cập nhật CCCD</Text>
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
    color: "#004D40",
    marginBottom: 6,
  },
  text: {
    fontSize: 14,
    color: "#003030",
    marginBottom: 3,
  },
  bold: {
    fontWeight: "bold",
    color: "#002F2F",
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
  button: {
    backgroundColor: "#00796B",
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
