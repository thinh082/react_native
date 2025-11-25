import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
  Linking,
} from "react-native";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import {
  LoginFacebook,
  LoginGoole,
  LoginHandle,
  LoginZalo,
} from "../services/login";
import { ShowToast } from "../utils/ToastMessage";
import { saveToken } from "../utils/secureStorage";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  AuthStackParamList,
  RootStackParamList,
} from "../Types/NavigationTypes";
import * as signalR from "@microsoft/signalr";

type LoginNavprop = NativeStackNavigationProp<AuthStackParamList, "DangNhap">;
type RootNavprop = NativeStackNavigationProp<RootStackParamList>;

const HUB_URL =
  "https://audrina-subultimate-ghostily.ngrok-free.dev/hubs/notify";

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<LoginNavprop>();
  const rootNavigation = useNavigation<RootNavprop>();
  const [connection, setConnection] = useState<signalR.HubConnection | null>(
    null
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  // 🟢 Xử lý đăng nhập email + password
  const handleLogin = async () => {
    try {
      const data = await LoginHandle(email, password);
      if (data.statusCode === 200 && data.token) {
        ShowToast(data.statusCode, data.message);
        await saveToken(data.token);
        if (data.loaiTaiKhoan === 3) {
          rootNavigation.navigate("Admin");
        } else {
          rootNavigation.navigate("Main");
        }
      } else {
        ShowToast(data.statusCode, data.message);
      }
    } catch (error: any) {
      ShowToast(222, error.message || "Có lỗi xảy ra");
    }
  };

  // 🟢 Đăng nhập Google
  const openGoogleLogin = async () => {
    try {
      const state = Date.now().toString();

      const conn = new signalR.HubConnectionBuilder()
        .withUrl(HUB_URL, {
          skipNegotiation: true,
          transport: signalR.HttpTransportType.WebSockets,
        })
        .withAutomaticReconnect()
        .build();

      conn.on("ReceiveGoogleAuthResult", async (data: any) => {
        try {
          const token = data?.result?.token;
          if (token) {
            await saveToken(token);
            ShowToast(200, "Đăng nhập Google thành công!");
            conn.stop();
            rootNavigation.navigate("Main");
          } else {
            Alert.alert("Lỗi", "Không tìm thấy token trong phản hồi!");
          }
        } catch (error) {
          Alert.alert("Lỗi", "Không thể hoàn tất đăng nhập Google.");
        }
      });

      await conn.start();
      await conn.invoke("JoinGroup", state);
      setConnection(conn);

      const result = await LoginGoole(state);
      if (result.statusCode === 200 && result.url) {
        Linking.openURL(result.url);
      } else {
        Alert.alert("Lỗi", result.message || "Không thể tạo URL đăng nhập.");
      }
    } catch (error) {
      Alert.alert("Lỗi", "Không thể khởi tạo đăng nhập Google.");
    }
  };
  // Đăng nhập facebook
  const openFacebookLogin = async () => {
    try {
      const state = Date.now().toString();

      const conn = new signalR.HubConnectionBuilder()
        .withUrl(HUB_URL, {
          skipNegotiation: true,
          transport: signalR.HttpTransportType.WebSockets,
        })
        .withAutomaticReconnect()
        .build();

      conn.on("ReceiveFacebookAuthResult", async (data: any) => {
        try {
          const token = data?.result?.token;
          if (token) {
            await saveToken(token);
            ShowToast(200, "Đăng nhập Facebook thành công!");
            conn.stop();
            rootNavigation.navigate("Main");
          } else {
            Alert.alert("Lỗi", "Không tìm thấy token trong phản hồi!");
          }
        } catch (error) {
          Alert.alert("Lỗi", "Không thể hoàn tất đăng nhập Facebook.");
        }
      });

      await conn.start();
      await conn.invoke("JoinGroup", state);
      setConnection(conn);

      const result = await LoginFacebook(state);
      if (result.statusCode === 200 && result.url) {
        Linking.openURL(result.url);
      } else {
        Alert.alert("Lỗi", result.message || "Không thể tạo URL đăng nhập.");
      }
    } catch (error) {
      Alert.alert("Lỗi", "Không thể khởi tạo đăng nhập Facebook.");
    }
  };

  // Đăng nhập zalo
  const openZaloLogin = async () => {
    try {
      const state = Date.now().toString();

      const conn = new signalR.HubConnectionBuilder()
        .withUrl(HUB_URL, {
          skipNegotiation: true,
          transport: signalR.HttpTransportType.WebSockets,
        })
        .withAutomaticReconnect()
        .build();

      conn.on("ReceiveZaloAuthResult", async (data: any) => {
        try {
          const token = data?.result?.token;
          if (token) {
            await saveToken(token);
            ShowToast(200, "Đăng nhập Zalo thành công!");
            conn.stop();
            rootNavigation.navigate("Main");
          } else {
            Alert.alert("Lỗi", "Không tìm thấy token trong phản hồi!");
          }
        } catch (error) {
          Alert.alert("Lỗi", "Không thể hoàn tất đăng nhập Zalo.");
        }
      });

      await conn.start();
      await conn.invoke("JoinGroup", state);
      setConnection(conn);

      const result = await LoginZalo(state);
      if (result.statusCode === 200 && result.url) {
        Linking.openURL(result.url);
      } else {
        Alert.alert("Lỗi", result.message || "Không thể tạo URL đăng nhập.");
      }
    } catch (error) {
      Alert.alert("Lỗi", "Không thể khởi tạo đăng nhập Zalo.");
    }
  };
  useEffect(() => {
    return () => {
      if (connection) {
        connection.stop();
      }
    };
  }, [connection]);

  return (
    <View style={style.container}>
      {/* Nửa hình tròn màu xanh nhạt ở trên cùng */}
      <View style={style.topHalfCircle} />
      
      {/* Tiêu đề */}
      <Text style={style.title}>Chào mừng đăng nhập</Text>

      {/* Logo */}
      <Image
        style={style.logo}
        resizeMode="contain"
        source={require("../assets/logo-khong-background2.png")}
      />

      {/* Email */}
      <View style={style.inputContainer}>
        <Ionicons name="mail-outline" size={22} color="#6c757d" />
        <TextInput
          placeholder="Email"
          keyboardType="email-address"
          placeholderTextColor="#9CA3AF"
          style={style.input}
          value={email}
          onChangeText={setEmail}
        />
      </View>

      {/* Mật khẩu */}
      <View style={style.inputContainer}>
        <Ionicons name="lock-closed-outline" size={22} color="#6c757d" />
        <TextInput
          style={style.input}
          placeholder="Mật khẩu"
          secureTextEntry={!showPassword}
          value={password}
          placeholderTextColor="#9CA3AF"
          onChangeText={setPassword}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Ionicons
            name={showPassword ? "eye-off-outline" : "eye-outline"}
            size={22}
            color="#6c757d"
          />
        </TouchableOpacity>
      </View>

      {/* Checkbox ghi nhớ */}
      <View style={style.rememberContainer}>
        <TouchableOpacity
          style={style.checkbox}
          onPress={() => setRemember(!remember)}
        >
          <Ionicons
            name={remember ? "checkbox-outline" : "square-outline"}
            size={22}
            color="#007bff"
          />
        </TouchableOpacity>
        <Text style={style.rememberText}>Ghi nhớ tài khoản</Text>
      </View>

      {/* Hàng ngang: Đăng nhập + Quên mật khẩu */}
      <View style={style.rowButtons}>
        <TouchableOpacity
          style={[style.button, style.button_login]}
          onPress={handleLogin}
        >
          <Text style={style.button_text}>Đăng Nhập</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[style.button, style.button_forgot]}
          onPress={() => navigation.navigate("QuenMatKhau")}
        >
          <Text style={style.forgotText}>Quên mật khẩu?</Text>
        </TouchableOpacity>
      </View>

      {/* --- Đăng nhập Google --- */}
      <TouchableOpacity
        style={style.socialButtonGoogle}
        onPress={openGoogleLogin}
        activeOpacity={0.8}
      >
        <View style={style.googleIconWrapper}>
          <FontAwesome
            name="google"
            size={18}
            color="#4285F4"
            style={style.googleIcon}
          />
        </View>
        <Text style={style.socialTextGoogle}>Đăng nhập với Google</Text>
      </TouchableOpacity>

      {/* --- Đăng nhập Facebook --- */}
      <TouchableOpacity
        style={style.socialButtonFacebook}
        onPress={openFacebookLogin}
      >
        <FontAwesome
          name="facebook"
          size={22}
          color="#fff"
          style={style.socialIcon}
        />
        <Text style={style.socialTextFacebook}>Đăng nhập với Facebook</Text>
      </TouchableOpacity>

      {/* --- Đăng nhập Zalo --- */}
      <TouchableOpacity style={style.button_zalo} onPress={openZaloLogin}>
        <View style={style.content_zalo}>
          <Image
            source={require("../assets/zalo_icon.png")}
            style={style.logo_zalo}
          />
          <Text style={style.text_zalo}>Đăng nhập qua ứng dụng Zalo</Text>
        </View>
      </TouchableOpacity>

      {/* Đăng ký */}
      <View style={style.footerText}>
        <Text>Bạn chưa có tài khoản? </Text>
        <TouchableOpacity onPress={() => navigation.navigate("DangKy")}>
          <Text style={style.registerText}>Đăng ký</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LoginScreen;

const style = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8f9fa",
    paddingHorizontal: 20,
    position: "relative",
  },
  topHalfCircle: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 150,
    backgroundColor: "#e0f2fe",
    borderBottomLeftRadius: 100,
    borderBottomRightRadius: 100,
    zIndex: 0,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 15,
    color: "#333",
    zIndex: 1,
  },
  logo: { width: 180, height: 100, marginBottom: 20, zIndex: 1 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    marginVertical: 6,
    width: "100%",
    backgroundColor: "#fff",
  },
  input: { flex: 1, padding: 10 },
  rememberContainer: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    marginTop: 5,
  },
  checkbox: { marginRight: 6 },
  rememberText: { fontSize: 14, color: "#333" },
  rowButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 15,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 5,
  },
  button_login: { backgroundColor: "#007bff" },
  button_forgot: {
    backgroundColor: "#e9ecef",
  },
  button_text: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  forgotText: { color: "#007bff", fontWeight: "500", fontSize: 15 },

  // 🟥 Nút Google - Giống Google thật
  socialButtonGoogle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#dadce0",
    marginTop: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 1,
  },
  googleIconWrapper: {
    width: 20,
    height: 20,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  googleIcon: {
    // FontAwesome Google icon
  },
  socialTextGoogle: {
    color: "#3c4043",
    fontSize: 14,
    fontWeight: "500",
    letterSpacing: 0.25,
  },

  // 🟦 Nút Facebook
  socialButtonFacebook: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    backgroundColor: "#1877F2",
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  socialTextFacebook: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  // Icon chung
  socialIcon: {
    marginRight: 10,
  },

  footerText: {
    flexDirection: "row",
    marginTop: 25,
  },
  registerText: { color: "#007bff", fontWeight: "600" },
  button_zalo: {
    flexDirection: "row",
    width: "100%",
    borderWidth: 1,
    borderColor: "#ddd",
    marginTop: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 1,
    backgroundColor: "#4DA3FF", // màu Zalo
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  content_zalo: {
    flexDirection: "row",
    alignItems: "center",
  },
  logo_zalo: {
    width: 22,
    height: 22,
    marginRight: 8,
  },
  text_zalo: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
