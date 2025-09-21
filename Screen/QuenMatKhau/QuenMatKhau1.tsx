import {
  StyleSheet,
  Text,
  View,
  Image,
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
    ForgotPasswordHandle(email, socccd)
      .then((result) => {
        ShowToast(result.statusCode, result.message);
        if (result.statusCode === 200) {
          setTimeout(() => {
            navigation.navigate("QuenMatKhau2", { email, socccd });
          }, 4000);
        }
      })
      .catch((error) => {
        ShowToast(222, error.message);
      });
  };

  return (
    <View style={style.container}>
      <Text style={style.title}>Quên Mật khẩu</Text>
      <Text style={style.subtitle}>
        Vui lòng nhập Email và số CCCD để nhận mã OTP đặt lại mật khẩu
      </Text>
      {/* Email */}
      <View
        style={[
          style.inputContainer,
          focusField === "email" && { borderColor: "#007bff" },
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

      {/* CCCD */}
      <View
        style={[
          style.inputContainer,
          focusField === "cccd" && { borderColor: "#007bff" },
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
      {errorsocccd ? <Text style={style.errortext}>{errorsocccd}</Text> : null}

      {/* Button */}
      <TouchableOpacity
        style={[style.button, style.buttonPrimary]}
        onPress={handleSubmit}
      >
        <Text style={style.buttonText}>Gửi mã OTP</Text>
      </TouchableOpacity>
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
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#212529",
  },
  subtitle: {
    fontSize: 14,
    color: "#6c757d",
    marginBottom: 20,
    textAlign: "center",
  },
  logo: {
    width: 140,
    height: 140,
  },
  inputContainer: {
    flexDirection: "row",
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#dee2e6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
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
    width: "100%",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 30,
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
  },
  errortext: {
    color: "red",
    fontSize: 12,
    alignSelf: "flex-start",
    marginLeft: 5,
    marginBottom: 6,
  },
});

export default QuenMatKhau1;
