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

import { useEffect, useState } from "react";
import { useRoute } from "@react-navigation/native";

import { RouteProp } from "@react-navigation/native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { QuenMatKhauStackParamList } from "../../Types/NavigationTypes";
import {
  ConfirmOTPHandle,
  ForgotPasswordHandle,
} from "../../services/quenmatkhau";
import { ShowToast } from "../../utils/ToastMessage";
type QuenMatKhau2NavProp = NativeStackNavigationProp<
  QuenMatKhauStackParamList,
  "QuenMatKhau2"
>;
export type QuenMatKhau2RouteProp = RouteProp<
  QuenMatKhauStackParamList,
  "QuenMatKhau2"
>;
const QuenMatKhau2: React.FC = () => {
  const [otp, setOtp] = useState("");
  const [errorotp, setErrorOtp] = useState("");
  const [countdown, setCountDown] = useState(0);
  const navigation = useNavigation<QuenMatKhau2NavProp>();
  const route = useRoute<QuenMatKhau2RouteProp>();
  const { email } = route.params;
  const { socccd } = route.params;
  const handleSubmit = () => {
    ConfirmOTPHandle(email, otp)
      .then((result) => {
        ShowToast(result.statusCode, result.message);
        if (result.statusCode === 200) {
          setTimeout(() => {
            navigation.navigate("QuenMatKhau3", { email });
          }, 4000);
        }
      })
      .catch((error) => {
        ShowToast(222, error.message);
      });
  };
  const handleResend = () => {
    ForgotPasswordHandle(email, socccd)
      .then((result) => {
        ShowToast(result.statusCode, result.message);
        setCountDown(60);
      })
      .catch((error) => {
        ShowToast(222, error.message);
      });
  };
  // xử lý hiệu ứng đếm ngược
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountDown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quên Mật Khẩu</Text>
      <Text style={styles.subtitle}>Vui lòng nhập mã OTP để xác thực</Text>
      <View style={styles.inputContainer}>
        <Ionicons
          name="key-outline"
          size={22}
          color="#6c757d"
          style={styles.icon}
        />
        <TextInput
          placeholder="Nhập mã OTP"
          keyboardType="number-pad"
          maxLength={6}
          placeholderTextColor="#6c757d"
          style={styles.input}
          value={otp}
          onChangeText={setOtp}
        />
      </View>

      {errorotp ? <Text style={styles.errorText}>{errorotp}</Text> : null}

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.confirmButton]}
          onPress={handleSubmit}
        >
          <Text style={styles.buttonText}>Xác Nhận</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.button,
            styles.resendButton,
            countdown > 0 && { opacity: 0.6 },
          ]}
          onPress={handleResend}
          disabled={countdown > 0}
        >
          <Text style={styles.buttonText}>
            {countdown > 0 ? `Gửi lại sau ${countdown}s` : "Gửi lại OTP"}
          </Text>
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
    fontWeight: "bold",
    marginBottom: 20,
  },
  logo: {
    width: 140,
    height: 140,
    marginBottom: 25,
  },
  inputContainer: {
    flexDirection: "row",
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    width: "100%",
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 16,
  },
  subtitle: {
    fontSize: 14,
    color: "#6c757d",
    marginBottom: 20,
    textAlign: "center",
  },
  icon: {
    marginRight: 8,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 12,
  },
  button: {
    flex: 1,
    alignItems: "center",
    padding: 14,
    borderRadius: 8,
    marginHorizontal: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  confirmButton: {
    backgroundColor: "#007bff",
  },
  resendButton: {
    backgroundColor: "#28a745",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  errorText: {
    color: "red",
    fontSize: 13,
    alignSelf: "flex-start",
    marginLeft: 10,
    marginBottom: 6,
  },
});

export default QuenMatKhau2;
