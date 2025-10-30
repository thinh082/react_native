import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { ProfileStackParamList } from "../../Types/NavigationTypes";

type NavProp = NativeStackNavigationProp<ProfileStackParamList>;

const CapNhatThongTinMenu = () => {
  const navigation = useNavigation<NavProp>();

  const Item = ({ icon, title, subtitle, onPress }: { icon: any; title: string; subtitle?: string; onPress: () => void }) => (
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

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Cập nhật thông tin</Text>

      <View style={styles.section}>
        <Item
          icon="person-circle-outline"
          title="Cập nhật thông tin cá nhân"
          subtitle="Tên, email, số điện thoại, địa chỉ..."
          onPress={() => navigation.navigate("CapNhatThongTin")}
        />
        <Item
          icon="id-card-outline"
          title="Cập nhật CCCD"
          subtitle="Số CCCD, quê quán, nơi thường trú..."
          onPress={() => navigation.navigate("UI_Card")}
        />
        <Item
          icon="airplane-outline"
          title="Cập nhật Passport"
          subtitle="Số hộ chiếu, ngày cấp, nơi cấp..."
          onPress={() => navigation.navigate("UI_Passport")}
        />
      </View>
    </ScrollView>
  );
};

export default CapNhatThongTinMenu;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f7f7f7" },
  header: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    paddingVertical: 16,
  },
  section: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#eee",
  },
  itemLeft: { flexDirection: "row", alignItems: "center" },
  itemTitle: { fontSize: 15, fontWeight: "500" },
  itemSub: { fontSize: 13, color: "#666" },
});


