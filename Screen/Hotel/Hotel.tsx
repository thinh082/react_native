// HotelListScreen.tsx
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
} from "react-native";
import { GetHotel } from "../../services/detail_hotel";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HotelStackParamList } from "../../Types/NavigationTypes";

type HotelNavProp = NativeStackNavigationProp<HotelStackParamList>;
const HotelListScreen = () => {
  const navigate = useNavigation<HotelNavProp>();
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [showModal, setShowModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchData = async () => {
        try {
          setLoading(true);
          const res = await GetHotel();
          console.log(res);
          if (isActive) {
            setHotels(res.data);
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

  // Sắp xếp theo giá
  const sortedHotels = [...hotels].sort((a, b) =>
    sortOrder === "asc" ? a.gia - b.gia : b.gia - a.gia
  );

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigate.navigate("detail_hotel", { id: item.id })}
    >
      <Image source={{ uri: item.hinh }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.title}>{item.tenPhong}</Text>
        <View style={styles.row}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Text key={index} style={styles.star}>
              ★
            </Text>
          ))}
        </View>
        <Text style={styles.desc} numberOfLines={2}>
          {item.moTa}
        </Text>
        <Text style={styles.price}>{item.gia.toLocaleString()} ₫ / đêm</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="blue" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Tiêu đề + dropdown lọc */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Danh sách khách sạn</Text>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowModal(true)}
        >
          <Text style={styles.filterText}>
            {sortOrder === "asc" ? "Giá tăng dần" : "Giá giảm dần"} ▼
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modal chọn lọc */}
      <Modal
        transparent
        visible={showModal}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setShowModal(false)}
        >
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setSortOrder("asc");
                setShowModal(false);
              }}
            >
              <Text>Giá tăng dần</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setSortOrder("desc");
                setShowModal(false);
              }}
            >
              <Text>Giá giảm dần</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Danh sách */}
      <FlatList
        data={sortedHotels}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
      />
    </View>
  );
};

export default HotelListScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  filterButton: {
    padding: 6,
  },
  filterText: {
    fontSize: 14,
    color: "#007BFF",
    fontWeight: "500",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingVertical: 12,
  },
  modalItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 12,
    marginBottom: 14,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  image: {
    width: 110,
    height: 90,
    borderRadius: 10,
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    marginBottom: 4,
  },
  star: {
    fontSize: 14,
    color: "#FFD700",
    marginRight: 2,
  },
  desc: {
    fontSize: 13,
    color: "#555",
    marginBottom: 6,
  },
  price: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#007BFF",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
