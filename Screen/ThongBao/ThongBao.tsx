import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  StatusBar,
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
import { LinearGradient } from "expo-linear-gradient";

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
      <StatusBar barStyle="light-content" />
      {/* Header Gradient */}
      <View style={styles.headerContainer}>
        <LinearGradient
          colors={["#4c669f", "#3b5998", "#192f6a"]}
          style={styles.headerGradient}
        >
          <Text style={styles.headerTitle}>Thông Báo</Text>
          <Text style={styles.headerSubtitle}>Cập nhật tin tức mới nhất</Text>
        </LinearGradient>
      </View>

      {/* Sub Header & Actions */}
      <View style={styles.actionRow}>
        <Text style={styles.sectionTitle}>Danh sách thông báo</Text>
        <TouchableOpacity
          onPress={() => setShowTrashMode(!showTrashMode)}
          style={[styles.trashBtn, showTrashMode && styles.trashBtnActive]}
        >
          <Ionicons
            name={showTrashMode ? "trash" : "trash-outline"}
            size={20}
            color={showTrashMode ? "#fff" : "red"}
          />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#4c669f" style={{ marginTop: 20 }} />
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
            <View style={styles.emptyContainer}>
              <Ionicons name="notifications-off-outline" size={50} color="#ccc" />
              <Text style={styles.emptyText}>Không có thông báo nào</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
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
  <TouchableOpacity onPress={() => onPress(id)} disabled={showTrash} activeOpacity={0.7}>
    <View style={[styles.card, !isread && styles.cardUnread]}>
      <View style={styles.cardLeft}>
        <View style={[styles.avatar, !isread && styles.avatarUnread]}>
          <Ionicons name="notifications" size={20} color="#fff" />
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.row}>
          <Text style={[styles.title, !isread && styles.titleUnread]} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.date}>{date}</Text>
        </View>
        <Text style={styles.message} numberOfLines={2}>{message}</Text>
      </View>

      {showTrash ? (
        <TouchableOpacity onPress={() => onDelete(id)} style={styles.deleteBtn}>
          <Ionicons name="trash" size={20} color="red" />
        </TouchableOpacity>
      ) : (
        !isread && <View style={styles.dot} />
      )}
    </View>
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
    zIndex: 10,
  },
  headerGradient: {
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight! + 20 : 60,
    paddingHorizontal: 20,
    paddingBottom: 30,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#e0e0e0",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  trashBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#fee2e2",
  },
  trashBtnActive: {
    backgroundColor: "red",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 50,
  },
  emptyText: {
    marginTop: 10,
    color: "#999",
    fontSize: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardUnread: {
    backgroundColor: "#f0f9ff",
    borderLeftWidth: 4,
    borderLeftColor: "#4c669f",
  },
  cardLeft: {
    marginRight: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#ccc",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarUnread: {
    backgroundColor: "#4c669f",
  },
  cardContent: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
    flex: 1,
    marginRight: 8,
  },
  titleUnread: {
    color: "#000",
    fontWeight: "700",
  },
  date: {
    fontSize: 12,
    color: "#888",
  },
  message: {
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },
  deleteBtn: {
    padding: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#4c669f",
    marginLeft: 8,
  },
});

export default ThongBaoScreen;
