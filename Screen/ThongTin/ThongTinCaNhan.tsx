import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
  StatusBar,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  ProfileStackParamList,
  RootStackParamList,
} from "../../Types/NavigationTypes";
import * as ImagePicker from "expo-image-picker";
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native";
import {
  ThongTinCoBanHandle,
  UpAvatarBanHandle,
} from "../../services/thongtin";
import { ShowToast } from "../../utils/ToastMessage";
import { removeToken } from "../../utils/secureStorage";
import { LinearGradient } from "expo-linear-gradient";

type ThongTinCaNhanNavProp = NativeStackNavigationProp<ProfileStackParamList>;
type RootNavprop = NativeStackNavigationProp<RootStackParamList>;

const ThongTinCaNhan: React.FC = () => {
  const rootNavigation = useNavigation<RootNavprop>();
  const [tenkh, setTenKh] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [avatarUri, setAvatarUri] = useState("https://i.pravatar.cc/150");

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchData = async () => {
        try {
          setLoading(true);

          const res = await ThongTinCoBanHandle();

          if (isActive && res.statusCode === 200) {
            setTenKh(res.data.tenKh);
            setEmail(res.data.email);
            setAvatarUri(res.data.hinhAnh || "https://i.pravatar.cc/150");
          }
        } catch (error) {
          console.log("Fetch error:", error);
        } finally {
          if (isActive) setLoading(false);
        }
      };

      fetchData();

      return () => {
        isActive = false;
      };
    }, [])
  );

  const navigation = useNavigation<ThongTinCaNhanNavProp>();
  // Hàm chọn ảnh
  const PickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      const image = result.assets[0];
      setAvatarUri(image.uri);

      try {
        const res = await UpAvatarBanHandle(image);
        if (res.statusCode === 200) {
          setAvatarUri(res.url);
        } else {
          ShowToast(res.statusCode, res.message);
        }
      } catch (err: any) {
        console.log("Upload error:", err);
      }
    }
  };

  const Logout = async () => {
    await removeToken();

    rootNavigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: "Auth",
            state: {
              index: 0,
              routes: [{ name: "DangNhap" }],
            },
          },
        ],
      })
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header Gradient */}
      <View style={styles.headerContainer}>
        <LinearGradient
          colors={["#4c669f", "#3b5998", "#192f6a"]}
          style={styles.headerGradient}
        >
          <Text style={styles.headerTitle}>Hồ sơ cá nhân</Text>
        </LinearGradient>
      </View>

      <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
        {/* User Info Card - Moved here to prevent clipping */}
        <View style={styles.userCard}>
          <View style={styles.avatarContainer}>
            <Image
              style={styles.avatar}
              source={{
                uri:
                  avatarUri ||
                  "https://www.freepik.com/free-vector/hand-drawn-asian-face-cartoon-illustration_45200005.htm",
              }}
            />
            <TouchableOpacity style={styles.cameraBtn} onPress={() => PickImage()}>
              <Ionicons name="camera" size={16} color="#4c669f" />
            </TouchableOpacity>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{tenkh ? tenkh : "Đang tải..."}</Text>
            <Text style={styles.userEmail}>{email}</Text>
          </View>
        </View>

        {/* General Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin chung</Text>

          <MenuItem
            icon="person-outline"
            title="Cập nhật thông tin"
            subtitle="Thay đổi email, số điện thoại..."
            onPress={() => navigation.navigate("CapNhatThongTinMenu")}
            color="#3b82f6"
          />
          <MenuItem
            icon="lock-closed-outline"
            title="Đổi mật khẩu"
            subtitle="Tăng cường bảo mật tài khoản"
            color="#f97316"
          />
          <MenuItem
            icon="bus-outline"
            title="Chuyến đi của bạn"
            subtitle="Lịch sử đặt vé và dịch vụ"
            onPress={() => navigation.navigate("DichVu")}
            color="#10b981"
          />
          <MenuItem
            icon="card-outline"
            title="Lịch sử thanh toán"
            subtitle="Xem lại các giao dịch đã thực hiện"
            onPress={() => navigation.navigate("ThanhToan")}
            color="#8b5cf6"
          />
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cài đặt</Text>
          <View style={styles.itemRow}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconBox, { backgroundColor: "#f1f5f9" }]}>
                <Ionicons name="notifications-outline" size={20} color="#64748b" />
              </View>
              <Text style={styles.itemTitle}>Thông báo</Text>
            </View>
            <Switch
              value={true}
              onValueChange={() => { }}
              trackColor={{ false: "#767577", true: "#4c669f" }}
              thumbColor={"#f4f3f4"}
            />
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => Logout()}
          >
            <Ionicons name="log-out-outline" size={20} color="#ef4444" />
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const MenuItem = ({
  icon,
  title,
  subtitle,
  onPress,
  color = "#444",
}: {
  icon: any;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  color?: string;
}) => (
  <TouchableOpacity style={styles.itemRow} onPress={onPress}>
    <View style={styles.itemLeft}>
      <View style={[styles.iconBox, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.itemTitle}>{title}</Text>
        {subtitle ? <Text style={styles.itemSub}>{subtitle}</Text> : null}
      </View>
    </View>
    <Ionicons name="chevron-forward" size={18} color="#cbd5e1" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  headerContainer: {
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: "hidden",
    backgroundColor: "#fff",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 0, // Removed zIndex to allow card to overlap
    // Removed marginBottom
  },
  headerGradient: {
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight! + 20 : 80,
    paddingHorizontal: 20,
    paddingBottom: 60, // Adjusted padding
    alignItems: "center",
    position: "relative",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
  },
  userCard: {
    marginTop: -50, // Pull up to overlap header
    marginBottom: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    elevation: 8, // Higher elevation than header
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    zIndex: 20, // Ensure it's on top
  },
  avatarContainer: {
    position: "relative",
    marginRight: 15,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#f1f5f9",
  },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 15,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: "#64748b",
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    overflow: 'visible', // Allow shadow to show if needed
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  textContainer: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
  },
  itemSub: {
    fontSize: 12,
    color: "#94a3b8",
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    backgroundColor: "#fee2e2",
    borderRadius: 12,
    marginTop: 10,
  },
  logoutText: {
    color: "#ef4444",
    fontWeight: "bold",
    marginLeft: 8,
    fontSize: 16,
  },
});

export default ThongTinCaNhan;
