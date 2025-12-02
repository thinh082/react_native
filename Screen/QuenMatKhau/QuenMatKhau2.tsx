import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Image,
} from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { QuenMatKhauStackParamList } from "../../Types/NavigationTypes";
import {
  ConfirmOTPHandle,
  ForgotPasswordHandle,
} from "../../services/quenmatkhau";
import { ShowToast } from "../../utils/ToastMessage";
import { OtpInput } from "react-native-otp-entry";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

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

  const handleSubmit = () => {
    let valid = true;
    if (otp.length < 6) {
      ShowToast(222, "Mã otp không hợp lệ!");
      valid = false;
    }
    if (valid) {
      ConfirmOTPHandle(email, otp)
        .then((result) => {
          ShowToast(result.statusCode, result.message);
          if (result.statusCode === 200) {
            setTimeout(() => {
              navigation.navigate("QuenMatKhau3", { email });
            }, 4000);
          }
        })
        .catch((error) => ShowToast(222, error.message));
    }
  };

  const handleResend = () => {
    ForgotPasswordHandle(email)
      .then((result) => {
        ShowToast(result.statusCode, result.message);
        setCountDown(60);
      })
      .catch((error) => ShowToast(222, error.message));
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setInterval(() => setCountDown((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Gradient */}
          <View style={styles.headerContainer}>
            <LinearGradient
              colors={["#4c669f", "#3b5998", "#192f6a"]}
              style={styles.headerGradient}
            >
              <View style={styles.logoContainer}>
                <Image
                  style={styles.logo}
                  resizeMode="contain"
                  source={require("../../assets/logo-khong-background2.png")}
                />
              </View>
              <Text style={styles.headerTitle}>Xác Thực OTP</Text>
              <Text style={styles.headerSubtitle}>
                Nhập mã OTP đã được gửi đến email
              </Text>
            </LinearGradient>
            <View style={styles.headerCurve} />
          </View>

          {/* Form Container */}
          <View style={styles.formContainer}>
            <Text style={styles.instructionText}>
              Mã xác thực đã được gửi đến{" "}
              <Text style={{ fontWeight: "bold", color: "#333" }}>{email}</Text>
              . Vui lòng kiểm tra hộp thư của bạn.
            </Text>

            <View style={styles.otpContainer}>
              <OtpInput
                numberOfDigits={6}
                onTextChange={(text) => setOtp(text)}
                focusColor="#4c669f"
                autoFocus
                theme={{
                  containerStyle: styles.otpWrapper,
                  pinCodeContainerStyle: styles.otpBox,
                  pinCodeTextStyle: styles.otpText,
                  focusedPinCodeContainerStyle: styles.otpBoxFocused,
                }}
              />
            </View>

            {errorotp ? <Text style={styles.errorText}>{errorotp}</Text> : null}

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.submitButtonWrapper}
                onPress={handleSubmit}
              >
                <LinearGradient
                  colors={["#4c669f", "#3b5998"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.buttonSubmit}
                >
                  <Text style={styles.buttonText}>Xác Nhận</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.resendButton,
                  countdown > 0 && { opacity: 0.6, borderColor: "#ccc" },
                ]}
                onPress={handleResend}
                disabled={countdown > 0}
              >
                <Text
                  style={[
                    styles.resendButtonText,
                    countdown > 0 && { color: "#999" },
                  ]}
                >
                  {countdown > 0 ? `Gửi lại sau ${countdown}s` : "Gửi lại mã OTP"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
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
    fontSize: 24,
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
  instructionText: {
    fontSize: 14,
    color: "#6c757d",
    textAlign: "center",
    marginBottom: 30,
    lineHeight: 20,
  },
  otpContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  otpWrapper: {
    width: "100%",
    justifyContent: "space-between",
    gap: 5,
  },
  otpBox: {
    borderRadius: 8,
    backgroundColor: "#f1f3f5",
    borderWidth: 1,
    borderColor: "transparent",
    width: 45,
    height: 50,
  },
  otpBoxFocused: {
    borderColor: "#4c669f",
    backgroundColor: "#fff",
  },
  otpText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  errorText: {
    color: "#ff6b6b",
    fontSize: 13,
    marginBottom: 15,
    alignSelf: "center",
  },
  buttonContainer: {
    marginTop: 10,
    gap: 15,
  },
  submitButtonWrapper: {
    borderRadius: 12,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#4c669f",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  buttonSubmit: {
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  resendButton: {
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#4c669f",
    backgroundColor: "#fff",
  },
  resendButtonText: {
    color: "#4c669f",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default QuenMatKhau2;
