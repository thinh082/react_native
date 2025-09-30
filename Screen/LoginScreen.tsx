import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import { LoginHandle } from "../services/login";
import { ShowToast } from "../utils/ToastMessage";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  AuthStackParamList,
  RootStackParamList,
} from "../Types/NavigationTypes";
import { useNavigation } from "@react-navigation/native";
import { saveToken } from "../utils/secureStorage";

import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";

WebBrowser.maybeCompleteAuthSession();

type LoginNavProp = NativeStackNavigationProp<AuthStackParamList, "DangNhap">;
type RootNavProp = NativeStackNavigationProp<RootStackParamList>;

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<LoginNavProp>();
  const rootNavigation = useNavigation<RootNavProp>();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [email, setEmail] = useState("");
  const [errorEmail, setErrorEmail] = useState("");
  const [errorPassword, setErrorPassword] = useState("");

  // Redirect URI
  const redirectUri = AuthSession.makeRedirectUri();

  // --- Google Login ---
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId:
      "596598398379-in2t43evk7clm9pffdjrvm8jg5mit72d.apps.googleusercontent.com",
    androidClientId:
      "596598398379-in2t43evk7clm9pffdjrvm8jg5mit72d.apps.googleusercontent.com",
    redirectUri,
  });

  useEffect(() => {
    if (response?.type === "success") {
      const { authentication } = response;
      if (authentication?.accessToken) {
        fetch("https://www.googleapis.com/userinfo/v2/me", {
          headers: { Authorization: `Bearer ${authentication.accessToken}` },
        })
          .then((res) => res.json())
          .then(async (user) => {
            ShowToast(200, "Đăng nhập Google thành công!");
            await saveToken(authentication.accessToken);
            rootNavigation.navigate("Main");
          })
          .catch(() => {
            ShowToast(500, "Lỗi lấy thông tin Google");
          });
      }
    }
  }, [response]);

  const validateForm = (): boolean => {
    let valid = true;
    setErrorEmail("");
    setErrorPassword("");

    if (!email) {
      setErrorEmail("Vui lòng nhập email");
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setErrorEmail("Email không hợp lệ");
      valid = false;
    }

    if (!password) {
      setErrorPassword("Vui lòng nhập mật khẩu");
      valid = false;
    } else if (password.length < 6) {
      setErrorPassword("Mật khẩu ít nhất 6 ký tự");
      valid = false;
    }

    return valid;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      const data = await LoginHandle(email, password);

      if (data.statusCode === 200 && data.token) {
        ShowToast(data.statusCode, data.message);
        await saveToken(data.token);
        rootNavigation.navigate("Main");
      } else {
        ShowToast(data.statusCode, data.message || "Đăng nhập thất bại");
      }
    } catch (error: any) {
      ShowToast(500, error.message || "Có lỗi xảy ra");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chào mừng bạn đã trở lại</Text>

      <Image
        style={styles.logo}
        resizeMode="contain"
        source={require("../assets/logo-khong-background2.png")}
      />

      {/* Email */}
      <View style={styles.inputContainer}>
        <Ionicons
          name="mail-outline"
          size={22}
          color="#6c757d"
          style={styles.icon}
        />
        <TextInput
          placeholder="Email"
          keyboardType="email-address"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />
      </View>
      {errorEmail ? <Text style={styles.errortext}>{errorEmail}</Text> : null}

      {/* Password */}
      <View style={styles.inputContainer}>
        <Ionicons name="lock-closed-outline" size={22} color="#6c757d" />
        <TextInput
          style={styles.input}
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
      {errorPassword ? (
        <Text style={styles.errortext}>{errorPassword}</Text>
      ) : null}

      {/* Remember */}
      <View style={styles.rememberContainer}>
        <TouchableOpacity onPress={() => setRemember(!remember)}>
          <Ionicons
            name={remember ? "checkbox" : "checkbox-outline"}
            size={22}
            color="#007bff"
          />
        </TouchableOpacity>
        <Text style={styles.rememberText}>Ghi nhớ đăng nhập</Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.button_login]}
          onPress={handleLogin}
        >
          <Text style={styles.button_text}>Đăng Nhập</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.button_outline]}
          onPress={() => navigation.navigate("QuenMatKhau")}
        >
          <Text style={styles.button_outline_text}>Quên mật khẩu</Text>
        </TouchableOpacity>
      </View>

      {/* Google Login */}
      <TouchableOpacity
        style={styles.googleButton}
        disabled={!request}
        onPress={async () => {
          console.log("RedirectUri dùng:", redirectUri);
          console.log("Request config:", request);

          const result = await promptAsync();

          // Log ra URL trả về để debug
          console.log("Google login result:", result);
        }}
      >
        <FontAwesome
          name="google"
          size={20}
          color="#DB4437"
          style={{ marginRight: 8 }}
        />
        <Text style={styles.googleText}>Đăng nhập với Google</Text>
      </TouchableOpacity>

      {/* Đăng ký */}
      <View style={styles.link}>
        <Text>Bạn chưa có tài khoản?</Text>
        <TouchableOpacity
          style={{ marginLeft: 6 }}
          onPress={() => navigation.navigate("DangKy")}
        >
          <Text style={styles.link_register}>Đăng ký</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
  googleText: {
    fontSize: 15,
    color: "#374151",
    fontWeight: "500",
  },
});

export default LoginScreen;
