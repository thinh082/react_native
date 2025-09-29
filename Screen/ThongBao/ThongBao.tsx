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
import {
  LayThongBaoHandle,
  ThongBao,
  xoaThongBao,
} from "../../services/thongbao";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ThongBaoStackParamList } from "../../Types/NavigationTypes";
import { Ionicons } from "@expo/vector-icons";
import { ShowToast } from "../../utils/ToastMessage";

type ThongBaoNavProp = NativeStackNavigationProp<
  ThongBaoStackParamList,
  "thongBao"
>;

const ThongBaoScreen: React.FC = () => {
  const navigation = useNavigation<ThongBaoNavProp>();
  const [notifications, setNotifications] = useState<ThongBao[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTrashMode, setShowTrashMode] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchData = async () => {
        try {
          setLoading(true);
          const res = await LayThongBaoHandle();
          if (isActive) {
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
    }, [])
  );

  const ChiTietThongBao = (id: number) => {
    if (!showTrashMode) {
      navigation.navigate("chiTietThongBao", { id });
    }
  };

  // Hàm xử lý khi bấm thùng rác của item
  const handleDeleteItem = async (id: number) => {
    try {
      const res = await xoaThongBao(id);
      if (res.statusCode === 200) {
        setNotifications((prev) => prev.filter((item) => item.id !== id));
        ShowToast(res.statusCode, res.message);
      } else {
        ShowToast(res.statusCode, res.message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Thông Báo</Text>

      {/* HEADER */}
      <View style={styles.subHeaderRow}>
        <Text style={styles.subHeader}>Previously</Text>
        <TouchableOpacity onPress={() => setShowTrashMode(!showTrashMode)}>
          <Ionicons name="trash-outline" size={24} color={"red"} />
        </TouchableOpacity>
      </View>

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
              showTrash={showTrashMode}
              onDelete={handleDeleteItem}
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
  showTrash,
  onDelete,
}: {
  id: number;
  title: string;
  date: string;
  message: string;
  isread: boolean;
  onPress: (id: number) => void;
  showTrash: boolean;
  onDelete: (id: number) => void;
}) => (
  <TouchableOpacity onPress={() => onPress(id)} disabled={showTrash}>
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

      {showTrash ? (
        <TouchableOpacity onPress={() => onDelete(id)}>
          <Ionicons name="trash" size={20} color="red" />
        </TouchableOpacity>
      ) : (
        !isread && <View style={styles.dot}></View>
      )}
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
  subHeader: { fontSize: 16, fontWeight: "600" },
  card: {
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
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
  subHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
});

export default ThongBaoScreen;
