import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { QuenMatKhauStackParamList } from "../../Types/NavigationTypes";
import { ForgotPasswordHandle } from "../../services/quenmatkhau";
import { ShowToast } from "../../utils/ToastMessage";
import { LinearGradient } from "expo-linear-gradient";

type QuenMatKhau1NavProp = NativeStackNavigationProp<
  QuenMatKhauStackParamList,
  "QuenMatKhau1"
>;

const QuenMatKhau1: React.FC = () => {
  const [email, setEmail] = useState("");
  const [erroremail, setErrorEmail] = useState("");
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
              <Text style={styles.headerTitle}>Quên Mật Khẩu</Text>
              <Text style={styles.headerSubtitle}>
                Nhập email để nhận mã xác thực
              </Text>
            </LinearGradient>
            <View style={styles.headerCurve} />
          </View>

          {/* Form Container */}
          <View style={styles.formContainer}>
            <Text style={styles.instructionText}>
              Vui lòng nhập địa chỉ Email đã đăng ký tài khoản của bạn. Chúng tôi
              sẽ gửi mã OTP để đặt lại mật khẩu.
            </Text>

            {/* Email */}
            <View style={styles.inputWrapper}>
              <Text style={styles.label}>Email</Text>
              <View
                style={[
                  styles.inputContainer,
                  erroremail ? styles.inputError : null,
                  focusField === "email" && styles.inputFocus,
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={focusField === "email" ? "#4c669f" : "#6c757d"}
                  style={styles.icon}
                />
                <TextInput
                  placeholder="nhapemail@example.com"
                  keyboardType="email-address"
                  placeholderTextColor="#adb5bd"
                  style={styles.input}
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    setErrorEmail("");
                  }}
                  onFocus={() => setFocusField("email")}
                  onBlur={() => setFocusField(null)}
                  autoCapitalize="none"
                />
              </View>
              {erroremail ? (
                <Text style={styles.errorText}>{erroremail}</Text>
              ) : null}
            </View>

            {/* Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                onPress={handleSubmit}
                style={styles.submitButtonWrapper}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={["#4c669f", "#3b5998"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.buttonSubmit}
                >
                  <Ionicons name="paper-plane-outline" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Gửi mã OTP</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.buttonBack}
                onPress={() => navigation.goBack()}
              >
                <Text style={styles.buttonBackText}>Quay lại đăng nhập</Text>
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
    marginBottom: 20,
    lineHeight: 20,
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
  inputFocus: {
    borderColor: "#4c669f",
    backgroundColor: "#fff",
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
    flexDirection: "row",
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  buttonBack: {
    alignItems: "center",
    padding: 10,
  },
  buttonBackText: {
    color: "#6c757d",
    fontSize: 14,
    fontWeight: "500",
  },
});

export default QuenMatKhau1;
