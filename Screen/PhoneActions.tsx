import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  Platform,
} from "react-native";

export default function PhoneActions() {
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  const validatePhone = (value: string) => {
    const onlyDigits = value.replace(/[^0-9+]/g, "");
    return onlyDigits.length > 0;
  };

  const handleCall = async () => {
    if (!validatePhone(phoneNumber)) {
      Alert.alert("Lỗi", "Vui lòng nhập số điện thoại hợp lệ");
      return;
    }
    const url = `tel:${phoneNumber}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Không hỗ trợ", "Thiết bị không hỗ trợ gọi điện");
    }
  };

  const handleSms = async () => {
    if (!validatePhone(phoneNumber)) {
      Alert.alert("Lỗi", "Vui lòng nhập số điện thoại hợp lệ");
      return;
    }
    const body = encodeURIComponent(message || "");
    // Trên Android, sms:<number>?body=... sẽ mở app SMS, không cần permission
    const url = Platform.select({
      android: `sms:${phoneNumber}?body=${body}`,
      ios: `sms:${phoneNumber}&body=${body}`,
      default: `sms:${phoneNumber}`,
    });
    if (!url) return;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Không hỗ trợ", "Thiết bị không hỗ trợ nhắn tin SMS");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gọi và Nhắn tin</Text>

      <Text style={styles.label}>Số điện thoại</Text>
      <TextInput
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        placeholder="Nhập số điện thoại"
        keyboardType="phone-pad"
        style={styles.input}
      />

      <Text style={styles.label}>Nội dung tin nhắn (tùy chọn)</Text>
      <TextInput
        value={message}
        onChangeText={setMessage}
        placeholder="Nhập nội dung..."
        multiline
        style={[styles.input, styles.textarea]}
      />

      <View style={styles.row}>
        <TouchableOpacity style={[styles.button, styles.callBtn]} onPress={handleCall}>
          <Text style={styles.buttonText}>📞 Gọi</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.smsBtn]} onPress={handleSms}>
          <Text style={styles.buttonText}>✉️ Nhắn tin</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  label: { fontSize: 14, color: "#444", marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: "#fafafa",
  },
  textarea: { height: 100, textAlignVertical: "top" },
  row: { flexDirection: "row", gap: 12, marginTop: 16 },
  button: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 10,
  },
  callBtn: { backgroundColor: "#34C759" },
  smsBtn: { backgroundColor: "#007AFF" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});


