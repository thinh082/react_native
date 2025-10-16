import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Pressable,
  ScrollView,
} from "react-native";
import {
  Ionicons,
  FontAwesome5,
  MaterialIcons,
  FontAwesome6,
} from "@expo/vector-icons";
import { useCallback, useState } from "react";
import { Picker } from "@react-native-picker/picker";
import GioiTinhData from "../../data/GioiTinh.json";
import QuocTichData from "../../data/QuocTich.json";
// import dữ liệu JSON
import tinhData from "../../data/Tinh.json";
import quanData from "../../data/Quan.json";
import phuongData from "../../data/Phuong.json";
import {
  CapNhatThongTinHandle,
  ThongTinCapNhat,
} from "../../services/thongtin";
import { ShowToast } from "../../utils/ToastMessage";
import { useFocusEffect } from "@react-navigation/native";

const CapNhatThongTin: React.FC = () => {
  const [ten, setTen] = useState("");
  const [errorten, setErrorTen] = useState("");
  const [email, setEmail] = useState("");
  const [erroremail, setErrorEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errorphone, setErrorPhone] = useState("");
  const [address, setAddress] = useState("");
  const [erroradress, setErrorAddress] = useState("");
  const [thanhpho, setThanhPho] = useState("");
  const [quan, setQuan] = useState("");
  const [phuong, setPhuong] = useState("");
  const [loading, setLoading] = useState(true);
  const [quocTich, setQuocTich] = useState("");
  const [gioiTinh, setGioiTinh] = useState("");
  // Lọc danh sách quận theo tỉnh đã chọn
  const filteredQuan = quanData.filter((q) => q.idTinh === thanhpho);
  // Lọc danh sách phường theo quận đã chọn
  const filteredPhuong = phuongData.filter((p) => p.idQuan === quan);
  // Lọc Quốc tịch
  const filteredQuocTich = QuocTichData.filter((p) => p.id === quocTich);
  //..s
  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchData = async () => {
        try {
          setLoading(true);
          const res = await ThongTinCapNhat();
          console.log(res);
          if (isActive) {
            setTen(res.data.tenKh);
            setPhone(res.data.soDienThoai);
            setAddress(res.data.soNha);
            setEmail(res.data.email);
            setPhuong(res.data.idPhuong.toString());
            setQuan(res.data.idQuan.toString());
            setThanhPho(res.data.idTinh.toString());
            setQuocTich(res.data.idQuocTich.toString());
            setGioiTinh(res.data.gioiTinh.toLocaleString());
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
      ShowToast(res.statusCode, res.message);
    } else {
      ShowToast(res.statusCode, res.message);
    }
  };
  return (
    <ScrollView>
      <View style={style.container}>
        <Text style={style.tittle}>Cập nhật thông tin</Text>
        {/* Tên */}
        <View style={style.inputContainer}>
          <Ionicons
            name="person-outline"
            size={22}
            color="#6c757d"
            style={style.icon}
          />
          <TextInput
            placeholder="Họ và Tên"
            keyboardType="default"
            style={style.input}
            value={ten}
            onChangeText={setTen}
          />
        </View>

        {/* Email */}
        <View style={style.inputContainer}>
          <Ionicons
            name="mail-outline"
            size={22}
            color="#6c757d"
            style={style.icon}
          />
          <TextInput
            placeholder="Email"
            keyboardType="email-address"
            style={style.input}
            value={email}
            onChangeText={setEmail}
          />
        </View>

        {/* Phone */}
        <View style={style.inputContainer}>
          <Ionicons
            name="call-outline"
            size={22}
            color="#6c757d"
            style={style.icon}
          />
          <TextInput
            placeholder="Số Điện Thoại"
            keyboardType="phone-pad"
            style={style.input}
            value={phone}
            onChangeText={setPhone}
          />
        </View>

        {/* Số Nhà */}
        <View style={style.inputContainer}>
          <FontAwesome6
            name="house-chimney-window"
            size={22}
            color="#6c757d"
            style={style.icon}
          />
          <TextInput
            placeholder="Số nhà"
            keyboardType="default"
            style={style.input}
            value={address}
            onChangeText={setAddress}
          />
        </View>
        {/* Picker Giới Tính*/}
        <View style={style.inputContainer}>
          <MaterialIcons
            name="face-6"
            size={24}
            color={"#6c757d"}
            style={style.icon}
          />
          <Picker
            selectedValue={gioiTinh}
            onValueChange={(value) => {
              setGioiTinh(value);
            }}
            style={style.picker}
          >
            <Picker.Item label="--Chọn Giới tính--" value="" color="gray" />
            {GioiTinhData.map((c) => (
              <Picker.Item key={c.id} label={c.ten} value={c.id} />
            ))}
          </Picker>
        </View>
        {/* Picker Thành Phố */}
        <View style={style.inputContainer}>
          <MaterialIcons
            name="map"
            size={24}
            color={"#6c757d"}
            style={style.icon}
          />
          <Picker
            selectedValue={thanhpho}
            onValueChange={(value) => {
              setThanhPho(value);
              setQuan("");
              setPhuong("");
            }}
            style={style.picker}
          >
            <Picker.Item label="--Chọn Thành Phố--" value="" color="gray" />
            {tinhData.map((c) => (
              <Picker.Item key={c.id} label={c.ten} value={c.id} />
            ))}
          </Picker>
        </View>

        {/* Picker Quận */}
        <View style={style.inputContainer}>
          <MaterialIcons
            name="map"
            size={24}
            color={"#6c757d"}
            style={style.icon}
          />
          <Picker
            selectedValue={quan}
            onValueChange={(value) => {
              setQuan(value);
              setPhuong("");
            }}
            style={style.picker}
            enabled={filteredQuan.length > 0}
          >
            <Picker.Item label="--Chọn Quận--" value="" color="gray" />
            {filteredQuan.map((d) => (
              <Picker.Item key={d.id} label={d.ten} value={d.id} />
            ))}
          </Picker>
        </View>

        {/* Picker Phường */}
        <View style={style.inputContainer}>
          <MaterialIcons
            name="location-on"
            size={24}
            color={"#6c757d"}
            style={style.icon}
          />
          <Picker
            selectedValue={phuong}
            onValueChange={(value) => setPhuong(value)}
            style={style.picker}
            enabled={filteredPhuong.length > 0}
          >
            <Picker.Item label="--Chọn Phường--" value="" color="gray" />
            {filteredPhuong.map((w) => (
              <Picker.Item key={w.id} label={w.ten} value={w.id} />
            ))}
          </Picker>
        </View>
        {/* Picker Quốc Tịch */}
        <View style={style.inputContainer}>
          <MaterialIcons
            name="self-improvement"
            size={24}
            color={"#6c757d"}
            style={style.icon}
          />
          <Picker
            selectedValue={quocTich}
            onValueChange={(value) => {
              setQuocTich(value);
            }}
            style={style.picker}
          >
            <Picker.Item label="--Chọn Quốc Tịch--" value="" color="gray" />
            {QuocTichData.map((c) => (
              <Picker.Item key={c.id} label={c.ten} value={c.id} />
            ))}
          </Picker>
        </View>
        {/* Buttons */}
        <View style={style.buttonContainer}>
          <Pressable
            style={[style.button, style.buttonRegister]}
            onPress={() => FuncCapNhatThongTin()}
          >
            <Text style={style.buttonText}>Cập Nhật Thông Tin</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
};

const style = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  tittle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    justifyContent: "center",
  },
  inputContainer: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    alignItems: "center",
    padding: 8,
    marginBottom: 10,
  },
  input: { flex: 1, height: 40, paddingHorizontal: 4 },
  icon: { marginRight: 8 },
  picker: { flex: 1 },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 10,
  },
  button: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 6,
    elevation: 3,
  },
  buttonRegister: { backgroundColor: "#007bff" },
  buttonCancel: { backgroundColor: "red" },
  buttonText: { color: "#fff", fontWeight: "600" },
});

export default CapNhatThongTin;
