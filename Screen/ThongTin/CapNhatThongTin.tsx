import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  Button,
} from "react-native";
import { Ionicons, FontAwesome5, MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Picker } from "@react-native-picker/picker";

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

  // Mock data JSON
  const cities = [
    { id: "HN", name: "Hà Nội" },
    { id: "HCM", name: "Hồ Chí Minh" },
    { id: "DN", name: "Đà Nẵng" },
  ];
  const districts = [
    { id: "Q1", name: "Quận 1" },
    { id: "Q2", name: "Quận 2" },
    { id: "Q3", name: "Quận 3" },
  ];
  const wards = [
    { id: "P1", name: "Phường 1" },
    { id: "P2", name: "Phường 2" },
    { id: "P3", name: "Phường 3" },
  ];
  const handleLogin = () => {
    let valid = true;
    setErrorEmail("");
    if (email === "") {
      setErrorEmail("Email không được rỗng");
      valid = false;
    }
    if (!validEmail(email)) {
      setErrorEmail("Email không đúng định dạng");
      valid = false;
    }
    if (phone.length !== 10) {
      setErrorPhone("Số điện thoại không đúng định dạng!");
      valid = false;
    }
    if (valid) {
    }
  };
  const validEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  return (
    <View style={style.container}>
      <Text style={style.tittle}>Cập nhật thông tin</Text>

      {/* TÊN KHÁCH HÀNG */}
      <View style={style.inputContainer}>
        <Ionicons
          name="person-outline"
          size={24}
          color={"#6c757d"}
          style={style.icon}
        ></Ionicons>
        <TextInput
          placeholder="Họ và Tên"
          keyboardType="default"
          placeholderTextColor="#6c757d"
          style={style.input}
          value={ten}
          onChangeText={setTen}
        ></TextInput>
      </View>
      {errorten ? <Text style={style.errortext}>{errorten}</Text> : null}
      {/* EMAIL */}
      <View style={style.inputContainer}>
        <Ionicons
          name="mail-outline"
          size={24}
          color={"#6c757d"}
          style={style.icon}
        ></Ionicons>
        <TextInput
          placeholder="Email"
          keyboardType="email-address"
          placeholderTextColor="#6c757d"
          style={style.input}
          value={email}
          onChangeText={setEmail}
        ></TextInput>
      </View>
      {erroremail ? <Text style={style.errortext}>{erroremail}</Text> : null}
      {/* SỐ ĐIỆN THOẠI */}
      <View style={style.inputContainer}>
        <Ionicons
          name="call-outline"
          size={24}
          color={"#6c757d"}
          style={style.icon}
        ></Ionicons>
        <TextInput
          placeholder="Số Điện Thoại"
          keyboardType="phone-pad"
          placeholderTextColor="#6c757d"
          style={style.input}
          value={phone}
          onChangeText={setPhone}
        ></TextInput>
      </View>
      {errorphone ? <Text style={style.errortext}>{errorphone}</Text> : null}
      {/* ĐỊA CHỈ */}
      <View style={style.inputContainer}>
        <FontAwesome5
          name="address-book"
          size={24}
          color={"#6c757d"}
          style={style.icon}
        ></FontAwesome5>
        <TextInput
          placeholder="Số Nhà"
          keyboardType="default"
          placeholderTextColor="#6c757d"
          style={style.input}
          value={phone}
          onChangeText={setAddress}
        ></TextInput>
      </View>
      {erroradress ? <Text style={style.errortext}>{erroradress}</Text> : null}
      {/* Phường */}
      <View style={style.inputContainer}>
        <MaterialIcons
          name="location-on"
          size={24}
          color={"#6c757d"}
          style={style.icon}
        ></MaterialIcons>
        <Picker
          selectedValue={phuong}
          onValueChange={(value) => setPhuong(value)}
          dropdownIconColor={"#007bff"}
          mode="dropdown"
          style={style.picker}
        >
          <Picker.Item
            label="--Chọn Phường--"
            value={""}
            color="gray"
          ></Picker.Item>
          {wards.map((w) => (
            <Picker.Item key={w.id} label={w.name} value={w.id}></Picker.Item>
          ))}
        </Picker>
      </View>
      {/* Quận */}
      <View style={style.inputContainer}>
        <MaterialIcons
          name="map"
          size={24}
          color={"#6c757d"}
          style={style.icon}
        ></MaterialIcons>
        <Picker
          selectedValue={phuong}
          onValueChange={(value) => setQuan(value)}
          dropdownIconColor={"#007bff"}
          mode="dropdown"
          style={style.picker}
        >
          <Picker.Item
            label="--Chọn Quận--"
            value={""}
            color="gray"
          ></Picker.Item>
          {districts.map((d) => (
            <Picker.Item key={d.id} label={d.name} value={d.id}></Picker.Item>
          ))}
        </Picker>
      </View>
      {/* Thành Phố */}
      <View style={style.inputContainer}>
        <MaterialIcons
          name="map"
          size={24}
          color={"#6c757d"}
          style={style.icon}
        ></MaterialIcons>
        <Picker
          selectedValue={phuong}
          onValueChange={(value) => setThanhPho(value)}
          dropdownIconColor={"#007bff"}
          mode="dropdown"
          style={style.picker}
        >
          <Picker.Item
            label="--Chọn Thành Phố--"
            value={""}
            color="gray"
          ></Picker.Item>
          {cities.map((c) => (
            <Picker.Item key={c.id} label={c.name} value={c.id}></Picker.Item>
          ))}
        </Picker>
      </View>
      <View style={style.buttonContainer}>
        <TouchableOpacity
          style={[style.button, style.button_login]}
          onPress={() => handleLogin()}
        >
          <Text style={style.button_text}>Cập Nhật</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[style.button, style.button_register]}>
          <Text style={style.button_text}>Hủy</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FDFDFD",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  tittle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  logo: {
    width: 150,
    height: 150,
  },
  inputContainer: {
    flexDirection: "row",
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    marginBottom: 8,
    width: "100%",
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  input: {
    flex: 1,
    height: 40,
  },
  icon: {
    marginRight: 8,
  },
  rememberContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  rememberText: {
    marginLeft: 8,
    color: "##6c757d",
    flex: 1,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 16,
  },
  button: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  button_login: {
    backgroundColor: "#007bff",
    padding: 16,
    borderRadius: 8,
  },
  button_register: {
    backgroundColor: "red",
    padding: 16,
    borderRadius: 8,
  },
  button_text: {
    color: "#fff",
    fontWeight: "bold",
  },
  link: {
    flexDirection: "row",
    paddingTop: 8,
  },
  errortext: {
    color: "red",
    fontSize: 12,
    alignSelf: "flex-start",
    marginLeft: 10,
    marginBottom: 10,
  },
  picker: {
    flex: 1,
  },
});
export default CapNhatThongTin;
