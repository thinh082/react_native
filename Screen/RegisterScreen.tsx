import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../Types/NavigationTypes";
import { ShowToast } from "../utils/ToastMessage";
import { RegisterHandle } from "../services/register";

type RegisterNavProp = NativeStackNavigationProp<AuthStackParamList, "DangKy">;

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<RegisterNavProp>();

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  const [errors, setErrors] = useState({
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const validate = (): boolean => {
    let valid = true;
    const newErrors = {
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    };

    if (!email) {
      newErrors.email = "Email không được rỗng";
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Email không đúng định dạng";
      valid = false;
    }

    if (!phone || phone.length !== 10) {
      newErrors.phone = "Số điện thoại không đúng định dạng!";
      valid = false;
    }

    if (!password) {
      newErrors.password = "Mật khẩu không được rỗng";
      valid = false;
    }
    // if (!/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
    //   newErrors.password = "Mật khẩu phải có ít nhất 1 chữ in hoa và 1 số";
    //   valid = false;
    // }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không trùng khớp";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    try {
      const result = await RegisterHandle(
        email,
        phone,
        password,
        confirmPassword
      );
      ShowToast(result.statusCode, result.message);

      if (result.statusCode === 200) {
        setTimeout(() => navigation.navigate("DangNhap"), 2000);
      }
    } catch (err: any) {
      console.error(err);
      ShowToast(500, err.message || "Đã có lỗi xảy ra");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Đăng Ký Tài Khoản</Text>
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
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />
      </View>
      {errors.email ? (
        <Text style={styles.errorText}>{errors.email}</Text>
      ) : null}

      {/* Phone */}
      <View style={styles.inputContainer}>
        <Ionicons
          name="call-outline"
          size={22}
          color="#6c757d"
          style={styles.icon}
        />
        <TextInput
          placeholder="Số Điện Thoại"
          keyboardType="phone-pad"
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
        />
      </View>
      {errors.phone ? (
        <Text style={styles.errorText}>{errors.phone}</Text>
      ) : null}

      {/* Password */}
      <View style={styles.inputContainer}>
        <Ionicons
          name="lock-closed-outline"
          size={22}
          color="#6c757d"
          style={styles.icon}
        />
        <TextInput
          placeholder="Mật khẩu"
          secureTextEntry={!showPassword}
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />
        <Pressable onPress={() => setShowPassword((prev) => !prev)}>
          <Ionicons
            name={showPassword ? "eye-off-outline" : "eye-outline"}
            size={22}
            color="#6c757d"
          />
        </Pressable>
      </View>
      {errors.password ? (
        <Text style={styles.errorText}>{errors.password}</Text>
      ) : null}

      {/* Confirm Password */}
      <View style={styles.inputContainer}>
        <Ionicons
          name="lock-closed-outline"
          size={22}
          color="#6c757d"
          style={styles.icon}
        />
        <TextInput
          placeholder="Xác Nhận Mật khẩu"
          secureTextEntry={!showConfirmPassword}
          style={styles.input}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
        <Pressable onPress={() => setShowConfirmPassword((prev) => !prev)}>
          <Ionicons
            name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
            size={22}
            color="#6c757d"
          />
        </Pressable>
      </View>
      {errors.confirmPassword ? (
        <Text style={styles.errorText}>{errors.confirmPassword}</Text>
      ) : null}

      {/* Remember */}
      <View style={styles.rememberContainer}>
        <Pressable onPress={() => setRemember((prev) => !prev)}>
          <Ionicons
            name={remember ? "checkbox" : "checkbox-outline"}
            size={22}
            color="#6c757d"
          />
        </Pressable>
        <Text style={styles.rememberText}>Ghi nhớ tài khoản?</Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <Pressable
          style={[styles.button, styles.buttonRegister]}
          onPress={handleRegister}
        >
          <Text style={styles.buttonText}>Đăng Ký</Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.buttonCancel]}
          onPress={() => navigation.navigate("DangNhap")}
        >
          <Text style={styles.buttonText}>Hủy</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default RegisterScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FDFDFD",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
  logo: { width: 140, height: 140 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 8,
    marginBottom: 6,
    width: "100%",
    backgroundColor: "#fff",
    elevation: 2,
  },
  input: { flex: 1, height: 40, paddingHorizontal: 4 },
  icon: { marginRight: 6 },
  errorText: {
    color: "red",
    fontSize: 12,
    alignSelf: "flex-start",
    marginLeft: 10,
  },
  rememberContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginVertical: 10,
  },
  rememberText: { marginLeft: 8, color: "#6c757d" },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 10,
  },
  button: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 6,
    elevation: 3,
  },
  buttonRegister: { backgroundColor: "#007bff" },
  buttonCancel: { backgroundColor: "red" },
  buttonText: { color: "#fff", fontWeight: "600" },
});
