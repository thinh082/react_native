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
import { LoginGoole, LoginHandle } from "../services/login";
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

const HUB_URL = "https://audrina-subultimate-ghostily.ngrok-free.dev/hubs/notify";

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<LoginNavprop>();
  const rootNavigation = useNavigation<RootNavprop>();
  const [connection, setConnection] = useState<signalR.HubConnection | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);


  // 🟢 Login bằng email + password
  const handleLogin = async () => {
    try {
      const data = await LoginHandle(email, password);
      if (data.statusCode === 200 && data.token) {
        ShowToast(data.statusCode, data.message);
        await saveToken(data.token);
        rootNavigation.navigate("Main");
      } else {
        ShowToast(data.statusCode, data.message);
      }
    } catch (error: any) {
      ShowToast(222, error.message || "Có lỗi xảy ra");
    }
  };

  // 🟢 Mở đăng nhập Google trong trình duyệt thật
  const openGoogleLogin = async () => {
    try {
      const state = Date.now().toString(); // tạo state ngẫu nhiên

      // 👉 Tạo connection tới SignalR hub
      const conn = new signalR.HubConnectionBuilder()
        .withUrl(HUB_URL, {
          skipNegotiation: true,
          transport: signalR.HttpTransportType.WebSockets,
        })
        .withAutomaticReconnect()
        .build();

      // 👉 Xử lý sự kiện nhận kết quả từ backend
        conn.on("ReceiveGoogleAuthResult", async (data: any) => {
          console.log("📩 Nhận dữ liệu Google:", data);

          try {
            // Lấy token từ dữ liệu trả về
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
            console.error("❌ Lỗi khi xử lý kết quả Google:", error);
            Alert.alert("Lỗi", "Không thể hoàn tất đăng nhập Google.");
          }
        });


      // 👉 Bắt đầu kết nối
      await conn.start();

      // 👉 Join vào nhóm (state)
      await conn.invoke("JoinGroup", state);

      setConnection(conn);

      const result = await LoginGoole(state);

      if (result.statusCode === 200 && result.url) {
       
        Linking.openURL(result.url); // mở Chrome hoặc Safari
      } else {
        Alert.alert("Lỗi", result.message || "Không thể tạo URL đăng nhập.");
      }
    } catch (error) {
      console.error("Lỗi tạo URL Google:", error);
      Alert.alert("Lỗi", "Không thể khởi tạo đăng nhập Google.");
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
      <Text style={style.title}>Chào mừng bạn đã trở lại</Text>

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

      {/* Password */}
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

      {/* Đăng nhập */}
      <TouchableOpacity
        style={[style.button, style.button_login]}
        onPress={handleLogin}
      >
        <Text style={style.button_text}>Đăng Nhập</Text>
      </TouchableOpacity>

      {/* Google Login */}
      <TouchableOpacity style={style.googleButton} onPress={openGoogleLogin}>
        <FontAwesome
          name="google"
          size={20}
          color="#DB4437"
          style={{ marginRight: 8 }}
        />
        <Text style={style.googleText}>Đăng nhập với Google</Text>
      </TouchableOpacity>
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
  },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 15 },
  logo: { width: 180, height: 100, marginBottom: 20 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    marginVertical: 6,
    width: "80%",
    backgroundColor: "#fff",
  },
  input: { flex: 1, padding: 10 },
  button: {
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    width: "80%",
    marginTop: 10,
  },
  button_login: { backgroundColor: "#007bff" },
  button_text: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginTop: 15,
    backgroundColor: "#fff",
  },
  googleText: { fontSize: 16, color: "#333" },
});
