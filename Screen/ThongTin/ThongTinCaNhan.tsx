import React, { useCallback, useState } from "react";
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
import DichVuScreen from "./DichVuScreen";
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
            console.log(res.data.tenKh);
            setEmail(res.data.email);
            setAvatarUri(res.data.hinhAnh || "https://i.pravatar.cc/150");
          } else if (isActive) {
            // Có lỗi từ API
            console.log("API Error:", res.message);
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
      const image = result.assets[0]; // object đầy đủ {uri, type, fileName...}
      setAvatarUri(image.uri);

      try {
        const res = await UpAvatarBanHandle(image);
        if (res.statusCode === 200) {
          setAvatarUri(res.url);
        } else {
          ShowToast(res.statusCode, res.message);
        }
      } catch (err: any) {
        if (err?.response) {
          console.log(
            "Upload error response:",
            err.response.status,
            err.response.data
          );
        } else if (err?.request) {
          console.log("Upload error request (no response):", err.message);
        } else {
          console.log("Upload error message:", err?.message || err);
        }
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
    <ScrollView style={styles.container}>
      {/* Header */}
      <Text style={styles.title}>THÔNG TIN CÁ NHÂN</Text>

      {/* User Info */}
      <View style={styles.userBox}>
        <Image
          style={styles.avatar}
          source={{
            uri:
              avatarUri ||
              "https://www.freepik.com/free-vector/hand-drawn-asian-face-cartoon-illustration_45200005.htm#fromView=keyword&page=1&position=3&uuid=541f2776-3bc2-4a65-b8ab-d8652ff19eef&query=Avatar+cartoon",
          }}
        />
        {/* Nút chọn ảnh avatar */}
        <TouchableOpacity style={styles.cameraBtn} onPress={() => PickImage()}>
          <Ionicons name="camera" size={18} color="#fff" />
        </TouchableOpacity>
        <View>
          <Text style={styles.userName}>{tenkh ? tenkh : "UserABC"}</Text>
          <Text style={styles.userEmail}>{email}</Text>
        </View>
      </View>

      {/* General Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin chung</Text>

        <MenuItem
          icon="person-outline"
          title="Cập nhật thông tin cá nhân"
          subtitle="Thay đổi email, số điện thoại,..."
          onPress={() => navigation.navigate("CapNhatThongTin")}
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
        <MenuItem
          icon="id-card-outline"
          title="Thêm hồ sơ giấy tờ"
          subtitle="Thêm CCCD,Passport ,..."
          onPress={()=>navigation.navigate("UI_Card")}
        />
        <MenuItem
          icon="bus"
          title="Chuyến đi của bạn"
          subtitle="Lưu trữ các dịch vụ của bạn!"
          onPress={() => navigation.navigate("DichVu")}
        />
        <MenuItem
          icon="cash-outline"
          title="Lịch sử thanh toán"
          subtitle="Lưu trữ các dịch vụ mà bạn đã thanh toan!"
          onPress={() => navigation.navigate("ThanhToan")}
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
        <TouchableOpacity
          style={[styles.itemRow, { marginTop: 10 }]}
          onPress={() => Logout()}
        >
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
  onPress,
}: {
  icon: any;
  title: string;
  subtitle?: string;
  onPress?: () => void;
}) => (
  <TouchableOpacity style={styles.itemRow} onPress={onPress}>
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
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#007AFF",
    borderRadius: 20,
    padding: 6,
  },
});

export default ThongTinCaNhan;
