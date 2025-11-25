import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { QuenMatKhauStackParamList } from "../../Types/NavigationTypes";
import {
  ConfirmOTPHandle,
  ForgotPasswordHandle,
} from "../../services/quenmatkhau";
import { ShowToast } from "../../utils/ToastMessage";
import { OtpInput } from "react-native-otp-entry";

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
      {/* Nửa hình tròn màu xanh nhạt ở trên cùng */}
      <View style={styles.topHalfCircle} />
      
      <Text style={styles.title}>Quên Mật Khẩu</Text>
      <Text style={styles.subtitle}>Vui lòng nhập mã OTP để xác thực</Text>

      <OtpInput
        numberOfDigits={6}
        onTextChange={(text) => setOtp(text)}
        focusColor="#007bff"
        autoFocus
        theme={{
          containerStyle: styles.otpWrapper,
          pinCodeContainerStyle: styles.otpBox,
          pinCodeTextStyle: styles.otpText,
        }}
      />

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
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    zIndex: 1,
  },
  subtitle: {
    fontSize: 15,
    color: "#6c757d",
    textAlign: "center",
    marginBottom: 28,
  },
  otpWrapper: {
    width: "80%",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  otpBox: {
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    elevation: 2,
  },
  otpText: {
    fontSize: 20,
    fontWeight: "600",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 10,
  },
  button: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 10,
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
    fontSize: 16,
  },
  errorText: {
    color: "red",
    fontSize: 13,
    marginBottom: 8,
    alignSelf: "flex-start",
    marginLeft: 10,
  },
});

export default QuenMatKhau2;
