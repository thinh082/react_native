import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  Button,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ShowToast } from "../utils/ToastMessage";
import { RegisterHandle } from "../services/register";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../Types/NavigationTypes";
import { useNavigation } from "@react-navigation/native";
type RegisterNavProp = NativeStackNavigationProp<AuthStackParamList>;
const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<RegisterNavProp>();
  const [password, setPassword] = useState("");
  const [confirmpassword, setConfirmPassword] = useState("");
  const [showpassword, setShowPassword] = useState(false);
  const [showconfirmpassword, setShowConfirmPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [email, setEmail] = useState("");
  const [erroremail, setErrorEmail] = useState("");
  const [errorpassword, setErrorPassword] = useState("");
  const [errorconfirmpassword, setErrorConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [errorphone, setErrorPhone] = useState("");
  const handleLogin = () => {
    let valid = true;
    setErrorEmail("");
    setErrorPassword("");
    if (email === "") {
      setErrorEmail("Email không được rỗng");
      valid = false;
    }
    if (password === "") {
      setErrorPassword("Mật khẩu không được rỗng");
    }
    if (!validEmail(email)) {
      setErrorEmail("Email không đúng định dạng");
      valid = false;
    }
    if (phone.length !== 10) {
      setErrorPhone("Số điện thoại không đúng định dạng!");
      valid = false;
    }
    if (password != confirmpassword) {
      setErrorConfirmPassword("Mật khẩu xác thực không trùng khớp");
      valid = false;
    }
    // if (!validPassword(password)) {
    //   setErrorPassword("Mật khẩu yêu cầu ít nhất 1 chữ in và 1 số");
    //   valid = false;
    // }
    if (valid) {
      RegisterHandle(email, phone, password, confirmpassword)
        .then((result) => {
          ShowToast(result.statusCode, result.message);
          if (result.statusCode === 200) {
            setTimeout(() => {
              navigation.navigate("DangNhap");
            }, 3000);
          }
        })
        .catch((err) => {
          console.error(err);
          ShowToast(222, err.message);
        });
    }
  };
  const validPassword = (password: string): boolean => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    return passwordRegex.test(password);
  };
  const validEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  return (
    <View style={style.container}>
      <Text style={style.tittle}>Đăng Ký Tài Khoản</Text>
      <Image
        style={style.logo}
        resizeMode="contain"
        source={require("../assets/logo-khong-background2.png")}
      ></Image>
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
      <View style={style.inputContainer}>
        <Ionicons
          name="lock-closed-outline"
          size={24}
          color={"#6c757d"}
        ></Ionicons>
        <TextInput
          style={style.input}
          placeholder="Mật khẩu"
          secureTextEntry={!showpassword}
          value={password}
          placeholderTextColor={"#6c757d"}
          onChangeText={setPassword}
        ></TextInput>
        <TouchableOpacity onPress={() => setShowPassword(!showpassword)}>
          <Ionicons
            name={showpassword ? "eye-off-outline" : "eye-outline"}
            size={24}
            color={"#6c757d"}
          ></Ionicons>
        </TouchableOpacity>
      </View>
      {errorpassword ? (
        <Text style={style.errortext}>{errorpassword}</Text>
      ) : null}

      <View style={style.inputContainer}>
        <Ionicons
          name="lock-closed-outline"
          size={24}
          color={"#6c757d"}
        ></Ionicons>
        <TextInput
          style={style.input}
          placeholder="Xác Nhận Mật khẩu"
          secureTextEntry={!showconfirmpassword}
          value={confirmpassword}
          placeholderTextColor={"#6c757d"}
          onChangeText={setConfirmPassword}
        ></TextInput>
        <TouchableOpacity
          onPress={() => setShowConfirmPassword(!showconfirmpassword)}
        >
          <Ionicons
            name={showconfirmpassword ? "eye-off-outline" : "eye-outline"}
            size={24}
            color={"#6c757d"}
          ></Ionicons>
        </TouchableOpacity>
      </View>
      {errorconfirmpassword ? (
        <Text style={style.errortext}>{errorconfirmpassword}</Text>
      ) : null}
      <View style={style.rememberContainer}>
        <TouchableOpacity onPress={() => setRemember(!remember)}>
          <Ionicons
            name={remember ? "checkbox" : "checkbox-outline"}
            size={24}
            color={"#6c757d"}
          ></Ionicons>
        </TouchableOpacity>
        <Text style={style.rememberText}>Ghi nhớ tài khoản?</Text>
      </View>
      <View style={style.buttonContainer}>
        <TouchableOpacity
          style={[style.button, style.button_login]}
          onPress={() => handleLogin()}
        >
          <Text style={style.button_text}>Đăng Ký</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[style.button, style.button_register]}
          onPress={() => navigation.navigate("DangNhap")}
        >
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
    flex: 1, // phải flex = 1 thì width 100% trên mới hoạt động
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
});
export default RegisterScreen;
