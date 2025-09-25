import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { LayThongBaoHandle, ThongBao } from "../../services/thongbao";
import { ThongTinRespone } from "../../services/thongtin";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ThongBaoStackParamList } from "../../Types/NavigationTypes";
type ThongBaoNavProp = NativeStackNavigationProp<
  ThongBaoStackParamList,
  "thongBao"
>;
const ThongBaoScreen: React.FC = () => {
  const navigation = useNavigation<ThongBaoNavProp>();
  const [notifications, setNotifications] = useState<ThongBao[]>([]);
  const [loading, setLoading] = useState(true);
  const idTaiKhoan = 13;

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchData = async () => {
        try {
          setLoading(true);
          const res = await LayThongBaoHandle(idTaiKhoan);
          if (isActive) {
            // đảm bảo res.data thực sự là array
            setNotifications(res);
          }
        } catch (error) {
          console.log(error);
        } finally {
          if (isActive) setLoading(false);
        }
      };
      fetchData();
      return () => {
        isActive = false;
      };
    }, [idTaiKhoan])
  );

  const ChiTietThongBao = (id: number) => {
    navigation.navigate("chiTietThongBao", { id });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Thông Báo</Text>
      <Text style={styles.subHeader}>Previously</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#5DB4FF" />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <NotificationItem
              id={item.id}
              title={item.tieuDe}
              date={
                item.ngayTao ? new Date(item.ngayTao).toLocaleDateString() : ""
              }
              message={item.noiDung}
              isread={item.isRead}
              onPress={() => ChiTietThongBao(item.id)}
            />
          )}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", marginTop: 20 }}>
              Không có thông báo nào
            </Text>
          }
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

const NotificationItem = ({
  id,
  title,
  date,
  message,
  isread,
  onPress,
}: {
  id: number;
  title: string;
  date: string;
  message: string;
  isread: boolean;
  onPress: (id: number) => void;
}) => (
  <TouchableOpacity onPress={() => onPress(id)}>
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>V.</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.row}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            <Text style={styles.date}>{date}</Text>
          </View>
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
      {isread ? null : <View style={styles.dot}></View>}
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  header: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 12,
  },
  subHeader: { fontSize: 16, fontWeight: "600", marginBottom: 12 },
  card: {
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  cardLeft: { flex: 1, flexDirection: "row" },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3B6C0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: { fontWeight: "700", color: "#333" },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  title: { fontWeight: "600", flex: 1, marginRight: 6 },
  date: { color: "#666", fontSize: 12 },
  message: { color: "#444", fontSize: 13, lineHeight: 18 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#4DA3FF",
    marginLeft: 6,
    marginTop: 4,
  },
});

export default ThongBaoScreen;
