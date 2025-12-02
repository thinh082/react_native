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
  KeyboardAvoidingView,
  ScrollView,
  Platform,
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
import { LinearGradient } from "expo-linear-gradient";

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
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={style.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Gradient */}
          <View style={style.headerContainer}>
            <LinearGradient
              colors={["#4c669f", "#3b5998", "#192f6a"]}
              style={style.headerGradient}
            >
              <View style={style.logoContainer}>
                <Image
                  style={style.logo}
                  resizeMode="contain"
                  source={require("../assets/logo-khong-background2.png")}
                />
              </View>
              <Text style={style.headerTitle}>Chào mừng trở lại!</Text>
              <Text style={style.headerSubtitle}>
                Đăng nhập để tiếp tục trải nghiệm
              </Text>
            </LinearGradient>
            <View style={style.headerCurve} />
          </View>

          {/* Form Container */}
          <View style={style.formContainer}>
            {/* Email */}
            <View style={style.inputWrapper}>
              <Text style={style.label}>Email</Text>
              <View style={style.inputContainer}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color="#6c757d"
                  style={style.icon}
                />
                <TextInput
                  placeholder="nhapemail@example.com"
                  keyboardType="email-address"
                  placeholderTextColor="#9CA3AF"
                  style={style.input}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                />
              </View>
            </View>

            {/* Mật khẩu */}
            <View style={style.inputWrapper}>
              <Text style={style.label}>Mật khẩu</Text>
              <View style={style.inputContainer}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color="#6c757d"
                  style={style.icon}
                />
                <TextInput
                  style={style.input}
                  placeholder="Nhập mật khẩu"
                  secureTextEntry={!showPassword}
                  value={password}
                  placeholderTextColor="#9CA3AF"
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color="#6c757d"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Checkbox ghi nhớ & Quên mật khẩu */}
            <View style={style.optionsContainer}>
              <View style={style.rememberContainer}>
                <TouchableOpacity
                  style={style.checkbox}
                  onPress={() => setRemember(!remember)}
                >
                  <Ionicons
                    name={remember ? "checkbox-outline" : "square-outline"}
                    size={20}
                    color="#007bff"
                  />
                </TouchableOpacity>
                <Text style={style.rememberText}>Ghi nhớ</Text>
              </View>

              <TouchableOpacity
                onPress={() => navigation.navigate("QuenMatKhau")}
              >
                <Text style={style.forgotText}>Quên mật khẩu?</Text>
              </TouchableOpacity>
            </View>

            {/* Nút Đăng Nhập */}
            <TouchableOpacity
              onPress={handleLogin}
              style={style.loginButtonWrapper}
            >
              <LinearGradient
                colors={["#4c669f", "#3b5998"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={style.buttonLogin}
              >
                <Text style={style.buttonText}>Đăng Nhập</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Divider */}
            <View style={style.dividerContainer}>
              <View style={style.dividerLine} />
              <Text style={style.dividerText}>Hoặc đăng nhập với</Text>
              <View style={style.dividerLine} />
            </View>

            {/* Social Buttons */}
            <View style={style.socialContainer}>
              {/* Google */}
              <TouchableOpacity
                style={style.socialButton}
                onPress={openGoogleLogin}
              >
                <FontAwesome name="google" size={20} color="#DB4437" />
              </TouchableOpacity>

              {/* Facebook */}
              <TouchableOpacity
                style={style.socialButton}
                onPress={openFacebookLogin}
              >
                <FontAwesome name="facebook" size={20} color="#4267B2" />
              </TouchableOpacity>

              {/* Zalo */}
              <TouchableOpacity style={style.socialButton} onPress={openZaloLogin}>
                <Image
                  source={require("../assets/zalo_icon.png")}
                  style={style.zaloIcon}
                />
              </TouchableOpacity>
            </View>

            {/* Đăng ký */}
            <View style={style.footerText}>
              <Text style={style.footerTextContent}>Bạn chưa có tài khoản? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("DangKy")}>
                <Text style={style.registerText}>Đăng ký ngay</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default LoginScreen;

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  headerContainer: {
    position: "relative",
    marginBottom: 20,
  },
  headerGradient: {
    paddingTop: 60,
    paddingBottom: 50,
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerCurve: {
    position: "absolute",
    bottom: -20,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: "transparent",
    zIndex: -1,
  },
  logoContainer: {
    backgroundColor: "white",
    borderRadius: 50,
    padding: 5,
    marginBottom: 15,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  logo: {
    width: 80,
    height: 80,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "#e0e0e0",
  },
  formContainer: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    marginTop: -30,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  inputWrapper: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#343a40",
    marginBottom: 6,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f3f5",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
    borderWidth: 1,
    borderColor: "transparent",
  },
  input: {
    flex: 1,
    height: "100%",
    marginLeft: 10,
    fontSize: 16,
    color: "#495057",
  },
  icon: {
    marginRight: 4,
  },
  optionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  rememberContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    marginRight: 6,
  },
  rememberText: {
    fontSize: 14,
    color: "#6c757d",
  },
  forgotText: {
    color: "#007bff",
    fontWeight: "600",
    fontSize: 14,
  },
  loginButtonWrapper: {
    borderRadius: 12,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#4c669f",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  buttonLogin: {
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#dee2e6",
  },
  dividerText: {
    marginHorizontal: 10,
    color: "#adb5bd",
    fontSize: 14,
  },
  socialContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
    marginBottom: 20,
  },
  socialButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: "#f1f3f5",
  },
  zaloIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  footerText: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
  },
  footerTextContent: {
    color: "#6c757d",
    fontSize: 15,
  },
  registerText: {
    color: "#007bff",
    fontWeight: "bold",
    fontSize: 15,
  },
});
