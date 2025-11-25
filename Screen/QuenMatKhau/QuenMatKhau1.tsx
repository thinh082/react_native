import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { FontAwesome } from "@expo/vector-icons";
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { QuenMatKhauStackParamList } from "../../Types/NavigationTypes";
import { ForgotPasswordHandle } from "../../services/quenmatkhau";
import { ShowToast } from "../../utils/ToastMessage";

type QuenMatKhau1NavProp = NativeStackNavigationProp<
  QuenMatKhauStackParamList,
  "QuenMatKhau1"
>;

const QuenMatKhau1: React.FC = () => {
  const [socccd, setSoCCCD] = useState("");
  const [email, setEmail] = useState("");
  const [erroremail, setErrorEmail] = useState("");
  const [errorsocccd, setErrorSoCCCD] = useState("");
  const [focusField, setFocusField] = useState<string | null>(null);

  const navigation = useNavigation<QuenMatKhau1NavProp>();

  const handleSubmit = () => {
    let valid = true;
    if (email.trim() === "") {
      setErrorEmail("Email không được rỗng!");
      valid = false;
    }
    if (valid) {
      ForgotPasswordHandle(email)
        .then((result) => {
          ShowToast(result.statusCode, result.message);
          if (result.statusCode === 200) {
            setTimeout(() => {
              navigation.navigate("QuenMatKhau2", { email });
            }, 1000);
          }
        })
        .catch((error) => {
          ShowToast(222, error.message);
        });
    }
  };

  return (
    <View style={style.container}>
      {/* Nửa hình tròn màu xanh nhạt ở trên cùng */}
      <View style={style.topHalfCircle} />
      
      <Text style={style.title}>Quên Mật khẩu</Text>
      <Text style={style.subtitle}>
        Đặt lại mật khẩu tài khoản của bạn. Vui lòng nhập Email và số CCCD để
        nhận mã OTP.
      </Text>

      {/* Email */}
      <View
        style={[
          style.inputContainer,
          focusField === "email" && {
            borderColor: "#007bff",
            borderWidth: 1.5,
          },
        ]}
      >
        <Ionicons
          name="mail-outline"
          size={22}
          color={focusField === "email" ? "#007bff" : "#6c757d"}
          style={style.icon}
        />
        <TextInput
          placeholder="Nhập Email"
          keyboardType="email-address"
          placeholderTextColor="#adb5bd"
          style={style.input}
          value={email}
          onChangeText={setEmail}
          onFocus={() => setFocusField("email")}
          onBlur={() => setFocusField(null)}
        />
      </View>
      {erroremail ? <Text style={style.errortext}>{erroremail}</Text> : null}

      {/* CCCD
      <View
        style={[
          style.inputContainer,
          focusField === "cccd" && { borderColor: "#007bff", borderWidth: 1.5 },
        ]}
      >
        <FontAwesome
          name="id-card-o"
          size={22}
          color={focusField === "cccd" ? "#007bff" : "#6c757d"}
          style={style.icon}
        />
        <TextInput
          style={style.input}
          placeholder="Nhập số CCCD"
          value={socccd}
          keyboardType="phone-pad"
          placeholderTextColor="#adb5bd"
          onChangeText={setSoCCCD}
          onFocus={() => setFocusField("cccd")}
          onBlur={() => setFocusField(null)}
        />
      </View>
      {errorsocccd ? <Text style={style.errortext}>{errorsocccd}</Text> : null} */}

      {/* Button */}
      <TouchableOpacity
        style={[style.button, style.buttonPrimary]}
        onPress={handleSubmit}
        activeOpacity={0.85}
      >
        <Ionicons name="paper-plane-outline" size={18} color="#fff" />
        <Text style={style.buttonText}>Gửi mã OTP</Text>
      </TouchableOpacity>

      {/* Extra links */}
      <View style={style.footerLinks}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={style.linkText}>Quay lại đăng nhập</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Text style={[style.linkText, { color: "#6c757d" }]}>
            Cần hỗ trợ?
          </Text>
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
    padding: 24,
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
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#212529",
    zIndex: 1,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 20,
    color: "#495057",
    marginBottom: 28,
    textAlign: "center",
    paddingHorizontal: 6,
  },
  inputContainer: {
    flexDirection: "row",
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#dee2e6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 14,
    width: "100%",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    height: 44,
    fontSize: 15,
    color: "#212529",
  },
  icon: {
    marginRight: 8,
  },
  button: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 4,
  },
  buttonPrimary: {
    backgroundColor: "#007bff",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
    marginLeft: 6,
  },
  errortext: {
    color: "red",
    fontSize: 12,
    alignSelf: "flex-start",
    marginLeft: 5,
    marginBottom: 6,
  },
  footerLinks: {
    marginTop: 20,
    flexDirection: "row",
    gap: 20,
  },
  linkText: {
    fontSize: 14,
    color: "#007bff",
    fontWeight: "500",
  },
});

export default QuenMatKhau1;
