import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

const ProfileScreen: React.FC = () => {
  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <Text style={styles.title}>THÔNG TIN CÁ NHÂN</Text>

      {/* User Info */}
      <View style={styles.userBox}>
        <Image
          style={styles.avatar}
          source={{ uri: "https://i.pravatar.cc/150" }}
        />
        <View>
          <Text style={styles.userName}>Tên khách hàng</Text>
          <Text style={styles.userEmail}>email@gmail.com</Text>
        </View>
      </View>

      {/* General Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin chung</Text>

        <MenuItem
          icon="person-outline"
          title="Cập nhật thông tin cá nhân"
          subtitle="Thay đổi email, số điện thoại,..."
        />
        <MenuItem
          icon="lock-closed-outline"
          title="Đổi mật khẩu"
          subtitle="Tăng cường bảo mật tài khoản!"
        />
        <MenuItem
          icon="mail-outline"
          title="Xác thực Email"
          subtitle="Tăng cường bảo mật tài khoản của bạn!"
        />
      </View>

      {/* Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tùy chọn</Text>
        <View style={styles.itemRow}>
          <View style={styles.itemLeft}>
            <Ionicons name="notifications-outline" size={22} color="#444" />
            <Text style={styles.itemTitle}>Thông báo</Text>
          </View>
          <Switch value={true} onValueChange={() => {}} />
        </View>
        <TouchableOpacity style={[styles.itemRow, { marginTop: 10 }]}>
          <View style={styles.itemLeft}>
            <Ionicons name="log-out-outline" size={22} color="red" />
            <Text style={[styles.itemTitle, { color: "red" }]}>Đăng xuất</Text>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const MenuItem = ({
  icon,
  title,
  subtitle,
}: {
  icon: any;
  title: string;
  subtitle?: string;
}) => (
  <TouchableOpacity style={styles.itemRow}>
    <View style={styles.itemLeft}>
      <Ionicons name={icon} size={22} color="#444" />
      <View style={{ marginLeft: 10 }}>
        <Text style={styles.itemTitle}>{title}</Text>
        {subtitle ? <Text style={styles.itemSub}>{subtitle}</Text> : null}
      </View>
    </View>
    <Ionicons name="chevron-forward" size={20} color="#999" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f7f7f7", padding: 16 },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 20,
  },
  userBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  avatar: { width: 60, height: 60, borderRadius: 30, marginRight: 16 },
  userName: { fontSize: 16, fontWeight: "600" },
  userEmail: { fontSize: 14, color: "#666" },
  section: {
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#444",
    marginBottom: 10,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#eee",
  },
  itemLeft: { flexDirection: "row", alignItems: "center" },
  itemTitle: { fontSize: 15, fontWeight: "500", marginLeft: 10 },
  itemSub: { fontSize: 13, color: "#666", marginLeft: 10 },
});

export default ProfileScreen;
