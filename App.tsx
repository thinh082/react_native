import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
export default function App() {
  const handle = (valid: boolean) => {
    if (valid) {
      Toast.show({
        type: "success",
        text1: "Đăng nhập thành công",
        text2: "Chào mừng bạn trở lại",
        text1Style: { fontSize: 18, fontWeight: "bold", color: "#000" },
        text2Style: { fontSize: 14, color: "#000" },
      });
    } else {
      Toast.show({
        type: "error",
        text1: "Đăng nhập thất bại!",
        text2: "Vui lòng kiểm tra mật khẩu/Email",
      });
    }
  };
  return (
    <View style={style.container}>
      <TouchableOpacity onPress={() => handle(true)}>
        <Text>Test</Text>
      </TouchableOpacity>
      <Toast config={toastConfig}></Toast>
    </View>
  );
}

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
const toastConfig = {
  success: ({ text1, text2 }: any) => (
    <View style={[styles.toastContainer, styles.successToast]}>
      <Text style={styles.successTitle}>{text1}</Text>
      {text2 ? <Text style={styles.successSubtitle}>{text2}</Text> : null}
    </View>
  ),
  error: ({ text1, text2 }: any) => (
    <View style={[styles.toastContainer, styles.errorToast]}>
      <Text style={styles.errorTitle}>{text1}</Text>
      {text2 ? <Text style={styles.errorSubtitle}>{text2}</Text> : null}
    </View>
  ),
};

const styles = StyleSheet.create({
  toastContainer: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    marginHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  // Success
  successToast: {
    backgroundColor: "#DFF2BF", // xanh nhạt
  },
  successTitle: {
    color: "#4F8A10",
    fontSize: 16,
    fontWeight: "bold",
  },
  successSubtitle: {
    color: "#4F8A10",
    fontSize: 14,
  },
  // Error
  errorToast: {
    backgroundColor: "#FFD2D2", // đỏ nhạt
  },
  errorTitle: {
    color: "#D8000C",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorSubtitle: {
    color: "#D8000C",
    fontSize: 14,
  },
});
