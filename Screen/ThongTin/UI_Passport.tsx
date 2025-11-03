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
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Picker } from "@react-native-picker/picker";
import QuocTichData from "../../data/QuocTich.json";
import NoiCapPassportData from "../../data/NoiCapPassport.json";
import DateTimePicker from "@react-native-community/datetimepicker";
import { CapNhatPassportHandle, ThongTinPassportHandle } from "../../services/thongtin";
import { ShowToast } from "../../utils/ToastMessage";

export default function PassportCard() {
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
  const colWidth = screenWidth / 12;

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
          ShowToast(res.statusCode, res.message || "Không tải được thông tin passport");
        }
      } catch (e: any) {
        ShowToast(500, e?.message || "Lỗi tải thông tin passport");
      }
    };
    loadPassport();
  }, []);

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
              Số hộ chiếu: <Text style={styles.bold}>{soPassport}</Text>
            </Text>
            <Text style={styles.text}>
              Tên trên hộ chiếu: <Text style={styles.bold}>{tenTrenPassport}</Text>
            </Text>
            <Text style={styles.text}>
              Quốc tịch: <Text style={styles.bold}>{quocTich}</Text>
            </Text>
            <Text style={styles.text}>
              Ngày cấp: <Text style={styles.bold}>{ngayCap ? `${ngayCap.getDate().toString().padStart(2,'0')}/${(ngayCap.getMonth()+1).toString().padStart(2,'0')}/${ngayCap.getFullYear()}` : ""}</Text>
            </Text>
            <Text style={styles.text}>
              Nơi cấp: <Text style={styles.bold}>{noiCap}</Text>
            </Text>
            <Text style={styles.text}>
              Ngày hết hạn: <Text style={styles.bold}>{ngayHetHan ? `${ngayHetHan.getDate().toString().padStart(2,'0')}/${(ngayHetHan.getMonth()+1).toString().padStart(2,'0')}/${ngayHetHan.getFullYear()}` : ""}</Text>
            </Text>
            <Text style={styles.text}>
              Loại hộ chiếu: <Text style={styles.bold}>{loaiPassport}</Text>
            </Text>
          </View>
        </LinearGradient>

        {/* --- Ô nhập liệu --- */}
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Số hộ chiếu"
            value={soPassport}
            onChangeText={setSoPassport}
          />
          <TextInput
            style={styles.input}
            placeholder="Tên trên hộ chiếu"
            value={tenTrenPassport}
            onChangeText={setTenTrenPassport}
          />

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

          <TouchableOpacity style={styles.input} onPress={() => setShowPickerCap(true)}>
            <Text>
              {ngayCap
                ? `${ngayCap.getDate().toString().padStart(2,'0')}/${(ngayCap.getMonth()+1).toString().padStart(2,'0')}/${ngayCap.getFullYear()}`
                : "Chọn ngày cấp"}
            </Text>
          </TouchableOpacity>
          <View style={styles.dropdownContainer}>
            <Text style={styles.label}>Nơi cấp</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={noiCap}
                onValueChange={(val) => setNoiCap(val)}
                style={styles.picker}
              >
                <Picker.Item label="Chọn nơi cấp" value="" />
                {NoiCapPassportData.map((item) => (
                  <Picker.Item key={item.id} label={item.ten} value={item.ten} />
                ))}
              </Picker>
            </View>
          </View>
          <TouchableOpacity style={styles.input} onPress={() => setShowPickerHetHan(true)}>
            <Text>
              {ngayHetHan
                ? `${ngayHetHan.getDate().toString().padStart(2,'0')}/${(ngayHetHan.getMonth()+1).toString().padStart(2,'0')}/${ngayHetHan.getFullYear()}`
                : "Chọn ngày hết hạn"}
            </Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Loại hộ chiếu (ví dụ: Phổ thông)"
            value={loaiPassport}
            onChangeText={setLoaiPassport}
          />
          <TextInput
            style={[styles.input, { height: 80 }]}
            placeholder="Ghi chú"
            value={ghiChu}
            onChangeText={setGhiChu}
            multiline
          />

          {/* Nút cập nhật */}
          <TouchableOpacity
            style={styles.button}
            onPress={async () => {
              try {
                // Validate: Ngày hết hạn phải >= 5 năm kể từ ngày cấp
                if (ngayCap && ngayHetHan) {
                  const minExpiry = new Date(ngayCap);
                  minExpiry.setFullYear(minExpiry.getFullYear() + 5);
                  if (ngayHetHan < minExpiry) {
                    ShowToast(400, "Ngày hết hạn không hợp lệ. Phải tối thiểu 5 năm kể từ ngày cấp.");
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
            }}
          >
            <Text style={styles.buttonText}>Cập nhật Hộ chiếu</Text>
          </TouchableOpacity>
        </View>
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
