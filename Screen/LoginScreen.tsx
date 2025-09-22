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
import { LoginHandle } from "../services/login";
import { ShowToast } from "../utils/ToastMessage";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../Types/NavigationTypes";

import { useNavigation } from "@react-navigation/native";
import { CommonActions } from "@react-navigation/native";
import { RootStackParamList } from "../Types/NavigationTypes";

type LoginNavprop = NativeStackNavigationProp<AuthStackParamList, "DangNhap">;
type RootNavprop = NativeStackNavigationProp<RootStackParamList>;

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<LoginNavprop>();
  const rootNavigation = useNavigation<RootNavprop>();
  const [password, setPassword] = useState("");
  const [showpassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [email, setEmail] = useState("");
  const [erroremail, setErrorEmail] = useState("");
  const [errorpassword, setErrorPassword] = useState("");

  const handleLogin = () => {
    // let valid = true;
    // setErrorEmail("");
    // setErrorPassword("");
    // if (email === "") {
    //   setErrorEmail("Email không được rỗng");
    //   valid = false;
    // }
    // if (password === "") {
    //   setErrorPassword("Mật khẩu không được rỗng");
    // }
    // if (!validEmail(email)) {
    //   setErrorEmail("Email không đúng định dạng");
    //   valid = false;
    // }
    // // if (!validPassword(password)) {
    // //   setErrorPassword("Mật khẩu yêu cầu ít nhất 1 chữ in và 1 số");
    // //   valid = false;
    // // }
    // if (valid) {
    //   LoginHandle(email, password)
    //     .then((result) => {
    //       ShowToast(result.statusCode, result.message);
    //       // Nếu đăng nhập thành công (statusCode 200), chuyển đến MainStack
    //       if (result.statusCode === 200) {
    //         setTimeout(() => {
    //           rootNavigation.navigate("Main");
    //         }, 2000);
    //       }
    //     })
    //     .catch((err) => {
    //       console.error(err);
    //       ShowToast(222, err.message);
    //     });
    // }
    rootNavigation.navigate("Main");
  };
  const validEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  return (
    <View style={style.container}>
      <Text style={style.tittle}>Chào mừng bạn đã trở lại</Text>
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
          <Text style={style.button_text}>Đăng Nhập</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[style.button, style.button_ForgetPassword]}
          onPress={() => navigation.navigate("QuenMatKhau")}
        >
          <Text style={style.button_text}>Quên mật khẩu</Text>
        </TouchableOpacity>
      </View>
      <View style={style.link}>
        <Text>Bạn chưa có tài khoản?</Text>
        <TouchableOpacity
          style={{ marginLeft: 8 }}
          onPress={() => navigation.navigate("DangKy")}
        >
          <Text style={{ color: "blue" }}>Đăng ký</Text>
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
  button_ForgetPassword: {
    backgroundColor: "#007bff",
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
export default LoginScreen;
