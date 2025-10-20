import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

export default function DoiMatKhauCard() {
  const [matKhauCu, setMatKhauCu] = useState("");
  const [matKhauMoi, setMatKhauMoi] = useState("");
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState("");
  const [showMatKhauCu, setShowMatKhauCu] = useState(false);
  const [showMatKhauMoi, setShowMatKhauMoi] = useState(false);
  const [showXacNhanMatKhau, setShowXacNhanMatKhau] = useState(false);
  const screenWidth = Dimensions.get("window").width;

  const toggleShowMatKhauCu = () => setShowMatKhauCu(!showMatKhauCu);
  const toggleShowMatKhauMoi = () => setShowMatKhauMoi(!showMatKhauMoi);
  const toggleShowXacNhanMatKhau = () => setShowXacNhanMatKhau(!showXacNhanMatKhau);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f2f2f2" }}>
      <View style={styles.container}>
        {/* --- Header Card --- */}
        <LinearGradient
          colors={["#87CEEB", "#B0E0E6"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.headerCard, { width: screenWidth * 0.9 }]}
        >
          <View style={styles.iconContainer}>
            <Ionicons name="lock-closed" size={40} color="#fff" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>ĐỔI MẬT KHẨU</Text>
            <Text style={styles.subtitle}>
              Bảo mật tài khoản của bạn
            </Text>
          </View>
        </LinearGradient>

        {/* --- Form đổi mật khẩu --- */}
        <View style={styles.form}>
          {/* Mật khẩu cũ */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Mật khẩu hiện tại</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Nhập mật khẩu hiện tại"
                value={matKhauCu}
                secureTextEntry={!showMatKhauCu}
                onChangeText={setMatKhauCu}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={toggleShowMatKhauCu}
              >
                <Ionicons
                  name={showMatKhauCu ? "eye-off" : "eye"}
                  size={20}
                  color="#666"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Mật khẩu mới */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Mật khẩu mới</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Nhập mật khẩu mới"
                value={matKhauMoi}
                secureTextEntry={!showMatKhauMoi}
                onChangeText={setMatKhauMoi}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={toggleShowMatKhauMoi}
              >
                <Ionicons
                  name={showMatKhauMoi ? "eye-off" : "eye"}
                  size={20}
                  color="#666"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Xác nhận mật khẩu mới */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Xác nhận mật khẩu mới</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Nhập lại mật khẩu mới"
                value={xacNhanMatKhau}
                secureTextEntry={!showXacNhanMatKhau}
                onChangeText={setXacNhanMatKhau}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={toggleShowXacNhanMatKhau}
              >
                <Ionicons
                  name={showXacNhanMatKhau ? "eye-off" : "eye"}
                  size={20}
                  color="#666"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Thông báo yêu cầu mật khẩu */}
          <View style={styles.requirementCard}>
            <Text style={styles.requirementTitle}>Yêu cầu mật khẩu:</Text>
            <View style={styles.requirementList}>
              <View style={styles.requirementItem}>
                <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                <Text style={styles.requirementText}>
                  Ít nhất 8 ký tự
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                <Text style={styles.requirementText}>
                  Có chữ hoa và chữ thường
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                <Text style={styles.requirementText}>
                  Có ít nhất 1 số
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                <Text style={styles.requirementText}>
                  Có ít nhất 1 ký tự đặc biệt
                </Text>
              </View>
            </View>
          </View>

          {/* Nút cập nhật */}
          <TouchableOpacity style={styles.button}>
            <LinearGradient
              colors={["#87CEEB", "#3B82F6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.buttonGradient}
            >
              <Ionicons name="save" size={20} color="#fff" style={styles.buttonIcon} />
              <Text style={styles.buttonText}>Cập nhật mật khẩu</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Nút hủy */}
          <TouchableOpacity style={styles.cancelButton}>
            <Text style={styles.cancelButtonText}>Hủy</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    paddingVertical: 20,
    backgroundColor: "#f2f2f2",
  },
  headerCard: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    marginBottom: 25,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(30, 58, 138, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#1E3A8A",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#3B82F6",
  },
  form: {
    width: "90%",
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 8,
    fontSize: 14,
    fontWeight: "600",
    color: "#1E3A8A",
  },
  inputWrapper: {
    position: "relative",
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#87CEEB",
    borderRadius: 12,
    padding: 15,
    paddingRight: 50,
    fontSize: 14,
    shadowColor: "#87CEEB",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  eyeButton: {
    position: "absolute",
    right: 15,
    top: 15,
    padding: 5,
  },
  requirementCard: {
    backgroundColor: "#F0F8FF",
    borderRadius: 12,
    padding: 15,
    marginBottom: 25,
    borderLeftWidth: 4,
    borderLeftColor: "#87CEEB",
  },
  requirementTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E3A8A",
    marginBottom: 10,
  },
  requirementList: {
    gap: 8,
  },
  requirementItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  requirementText: {
    fontSize: 13,
    color: "#3B82F6",
    marginLeft: 8,
  },
  button: {
    marginBottom: 15,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#87CEEB",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  buttonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  cancelButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#87CEEB",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#3B82F6",
    fontWeight: "500",
    fontSize: 16,
  },
});
