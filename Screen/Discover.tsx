import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";

// Giao diện "Khám phá" với nền tím, banner minh hoạ, và 6 ô chức năng dạng lưới
export default function Discover() {
  const tiles: Array<{ key: string; label: string; color: string; icon: string }> = [
    { key: "new", label: "Hàng mới", color: "#3CD2B4", icon: "✔️" },
    { key: "saved", label: "Liên kết đã lưu", color: "#FF3B7A", icon: "🔗" },
    { key: "home", label: "Nhà của tôi", color: "#F4C76C", icon: "🏠" },
    { key: "eye", label: "Xem trực tiếp", color: "#5B4BDF", icon: "👁️" },
    { key: "pro", label: "Tài khoản Pro", color: "#214B7E", icon: "➕" },
    { key: "recent", label: "Tệp gần đây", color: "#7ADBF2", icon: "🗂️" },
  ];

  return (
    <View style={styles.container}>
      {/* Nền tím và tiêu đề */}
      <View style={styles.headerBg}>
        <Text style={styles.title}>Khám phá</Text>
        <View style={styles.banner}>
          {/* Dùng ảnh minh hoạ có sẵn làm placeholder */}
          <Image
            source={require("../assets/logo-parador.png")}
            resizeMode="contain"
            style={{ width: 220, height: 140 }}
          />
        </View>
      </View>

      {/* Thẻ trắng bo tròn chứa các ô chức năng */}
      <View style={styles.card}>
        {tiles.map((t) => (
          <TouchableOpacity key={t.key} activeOpacity={0.8} style={[styles.tile, { backgroundColor: t.color }]}>
            <View style={styles.iconBadge}>
              <Text style={styles.iconText}>{t.icon}</Text>
            </View>
            <Text style={styles.tileLabel}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#5B3FD6" },
  headerBg: { paddingTop: 32, paddingHorizontal: 20 },
  title: { color: "#fff", fontSize: 22, fontWeight: "700", textAlign: "center", marginBottom: 16 },
  banner: {
    height: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 18,
    // đổ bóng nhẹ
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    // lưới 3 cột
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  tile: {
    width: "31%",
    height: 110,
    borderRadius: 14,
    marginBottom: 12,
    padding: 12,
    alignItems: "flex-start",
    justifyContent: "flex-start",
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#ffffffaa",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  iconText: { fontSize: 14 },
  tileLabel: { color: "#fff", fontSize: 14, fontWeight: "700" },
});


