import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import { useState } from "react";
import { LoginHandle } from "../services/login";
import { ShowToast } from "../utils/ToastMessage";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  AuthStackParamList,
  RootStackParamList,
} from "../Types/NavigationTypes";
import { useNavigation } from "@react-navigation/native";
import { saveToken } from "../utils/secureStorage";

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

  const handleLogin = async () => {
    try {
      const data = await LoginHandle(email, password);

      if (data.statusCode === 200 && data.token) {
        ShowToast(data.statusCode, data.message);
        console.log(data.token);
        await saveToken(data.token);

        rootNavigation.navigate("Main");
      } else {
        ShowToast(data.statusCode, data.message);
      }
    } catch (error: any) {
      ShowToast(222, error.message || "Có lỗi xảy ra");
    }
  };
  return (
    <View style={style.container}>
      <Text style={style.title}>Chào mừng bạn đã trở lại</Text>

      <Image
        style={style.logo}
        resizeMode="contain"
        source={require("../assets/logo-khong-background2.png")}
      />

      {/* Email */}
      <View style={style.inputContainer}>
        <Ionicons
          name="mail-outline"
          size={22}
          color={"#6c757d"}
          style={style.icon}
        />
        <TextInput
          placeholder="Email"
          keyboardType="email-address"
          placeholderTextColor="#9CA3AF"
          style={style.input}
          value={email}
          onChangeText={setEmail}
        />
      </View>
      {erroremail ? <Text style={style.errortext}>{erroremail}</Text> : null}

      {/* Password */}
      <View style={style.inputContainer}>
        <Ionicons name="lock-closed-outline" size={22} color={"#6c757d"} />
        <TextInput
          style={style.input}
          placeholder="Mật khẩu"
          secureTextEntry={!showpassword}
          value={password}
          placeholderTextColor="#9CA3AF"
          onChangeText={setPassword}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showpassword)}>
          <Ionicons
            name={showpassword ? "eye-off-outline" : "eye-outline"}
            size={22}
            color={"#6c757d"}
          />
        </TouchableOpacity>
      </View>
      {errorpassword ? (
        <Text style={style.errortext}>{errorpassword}</Text>
      ) : null}

      {/* Remember */}
      <View style={style.rememberContainer}>
        <TouchableOpacity onPress={() => setRemember(!remember)}>
          <Ionicons
            name={remember ? "checkbox" : "checkbox-outline"}
            size={22}
            color={"#007bff"}
          />
        </TouchableOpacity>
        <Text style={style.rememberText}>Ghi nhớ đăng nhập</Text>
      </View>

      {/* Buttons */}
      <View style={style.buttonContainer}>
        <TouchableOpacity
          style={[style.button, style.button_login]}
          onPress={handleLogin}
        >
          <Text style={style.button_text}>Đăng Nhập</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[style.button, style.button_outline]}
          onPress={() => navigation.navigate("QuenMatKhau")}
        >
          <Text style={style.button_outline_text}>Quên mật khẩu</Text>
        </TouchableOpacity>
      </View>
      {/* Google Login */}
      <TouchableOpacity style={style.googleButton}>
        <FontAwesome
          name="google"
          size={20}
          color="#DB4437"
          style={{ marginRight: 8 }}
        ></FontAwesome>
        <Text style={style.googleText}>Đăng nhập với Google</Text>
      </TouchableOpacity>

      {/* Đăng ký */}
      <View style={style.link}>
        <Text>Bạn chưa có tài khoản?</Text>
        <TouchableOpacity
          style={{ marginLeft: 6 }}
          onPress={() => navigation.navigate("DangKy")}
        >
          <Text style={style.link_register}>Đăng ký</Text>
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
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
  },
  logo: {
    width: 140,
    height: 140,
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: "row",
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 12,
    marginBottom: 12,
    width: "100%",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    height: 44,
    fontSize: 14,
    color: "#111827",
    marginLeft: 8,
  },
  icon: {
    marginRight: 4,
  },
  rememberContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  rememberText: {
    marginLeft: 8,
    color: "#374151",
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
  },
  button: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
    marginHorizontal: 6,
  },
  button_login: {
    backgroundColor: "#007bff",
  },
  button_outline: {
    borderWidth: 1,
    borderColor: "#007bff",
    backgroundColor: "#fff",
  },
  button_text: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
  button_outline_text: {
    color: "#007bff",
    fontWeight: "600",
    fontSize: 15,
  },
  link: {
    flexDirection: "row",
    paddingTop: 4,
  },
  link_register: {
    color: "#007bff",
    fontWeight: "600",
  },
  errortext: {
    color: "red",
    fontSize: 12,
    alignSelf: "flex-start",
    marginLeft: 6,
    marginBottom: 8,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#fff",
    marginBottom: 16,
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  googleText: {
    fontSize: 15,
    color: "#374151",
    fontWeight: "500",
  },
});

export default LoginScreen;
