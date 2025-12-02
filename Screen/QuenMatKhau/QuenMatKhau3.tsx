import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { QuenMatKhauStackParamList } from "../../Types/NavigationTypes";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useState } from "react";
import { CommonActions } from "@react-navigation/native";
import { ChangePassword } from "../../services/quenmatkhau";
import { ShowToast } from "../../utils/ToastMessage";
import { LinearGradient } from "expo-linear-gradient";

type QuenMatKhau3NavProp = NativeStackNavigationProp<
  QuenMatKhauStackParamList,
  "QuenMatKhau3"
>;
export type QuenMatKhau3RouteProp = RouteProp<
  QuenMatKhauStackParamList,
  "QuenMatKhau3"
>;
const QuenMatKhau3: React.FC = () => {
  const [errorpassword, setErrorPassword] = useState("");
  const [errorconfirmpassword, setErrorConfirmPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmpassword, setConfirmPassword] = useState("");
  const [showpassword, setShowPassword] = useState(false);
  const [showconfirmpassword, setShowConfirmPassword] = useState(false);
  const navigation = useNavigation<QuenMatKhau3NavProp>();
  const route = useRoute<QuenMatKhau3RouteProp>();
  const { email } = route.params;

  const handleSubmit = () => {
    let valid = true;
    if (password.trim() === "" && confirmpassword.trim() === "") {
      valid = false;
      setErrorPassword("Mật khẩu đang rỗng!");
      setErrorConfirmPassword("Mật khẩu xác nhận đang rỗng!");
    }
    if (password != confirmpassword) {
      valid = false;
      ShowToast(222, "Mật khẩu xác nhận không trùng!");
    }
    if (valid) {
      ChangePassword(email, password, confirmpassword)
        .then((result) => {
          ShowToast(result.statusCode, result.message);
          if ((result.statusCode, result.message)) {
            setTimeout(() => {
              navigation.getParent()?.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [
                    {
                      name: "Auth",
                      state: { index: 0, routes: [{ name: "DangNhap" }] },
                    },
                  ],
                })
              );
            }, 2000);
          }
        })
        .catch((error) => {
          ShowToast(222, error.message);
        });
    }
  };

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
              <Text style={styles.headerTitle}>Đặt Lại Mật Khẩu</Text>
              <Text style={styles.headerSubtitle}>
                Nhập mật khẩu mới cho tài khoản của bạn
              </Text>
            </LinearGradient>
            <View style={styles.headerCurve} />
          </View>

          {/* Form Container */}
          <View style={styles.formContainer}>
            {/* Password */}
            <View style={styles.inputWrapper}>
              <Text style={styles.label}>Mật khẩu mới</Text>
              <View
                style={[
                  styles.inputContainer,
                  errorpassword ? styles.inputError : null,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={"#6c757d"}
                  style={styles.icon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Nhập mật khẩu mới"
                  secureTextEntry={!showpassword}
                  value={password}
                  placeholderTextColor={"#adb5bd"}
                  onChangeText={(text) => {
                    setPassword(text);
                    setErrorPassword("");
                  }}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showpassword)}>
                  <Ionicons
                    name={showpassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={"#6c757d"}
                  />
                </TouchableOpacity>
              </View>
              {errorpassword ? (
                <Text style={styles.errorText}>{errorpassword}</Text>
              ) : null}
            </View>

            {/* Confirm Password */}
            <View style={styles.inputWrapper}>
              <Text style={styles.label}>Xác nhận mật khẩu</Text>
              <View
                style={[
                  styles.inputContainer,
                  errorconfirmpassword ? styles.inputError : null,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={"#6c757d"}
                  style={styles.icon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Nhập lại mật khẩu mới"
                  secureTextEntry={!showconfirmpassword}
                  value={confirmpassword}
                  placeholderTextColor={"#adb5bd"}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    setErrorConfirmPassword("");
                  }}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showconfirmpassword)}
                >
                  <Ionicons
                    name={showconfirmpassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={"#6c757d"}
                  />
                </TouchableOpacity>
              </View>
              {errorconfirmpassword ? (
                <Text style={styles.errorText}>{errorconfirmpassword}</Text>
              ) : null}
            </View>

            {/* Button */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.submitButtonWrapper}
                onPress={() => handleSubmit()}
              >
                <LinearGradient
                  colors={["#4c669f", "#3b5998"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.buttonSubmit}
                >
                  <Text style={styles.buttonText}>Đổi mật khẩu</Text>
                </LinearGradient>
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
  inputWrapper: {
    marginBottom: 20,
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
  inputError: {
    borderColor: "#ff6b6b",
    backgroundColor: "#fff5f5",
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
  errorText: {
    color: "#ff6b6b",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  buttonContainer: {
    marginTop: 10,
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
});
export default QuenMatKhau3;
