import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Platform,
  StatusBar,
} from "react-native";
import {
  ApplyVoucherHandle,
  formatGiaTriGiam,
  LayToanBoPhieuGiamGiaHandle,
  PhieuGiamGiaModel,
  TimPhieuGiamGiahandle,
} from "../services/phieugiamgia";
import { ShowToast } from "../utils/ToastMessage";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const PhieuGiamGiaScreen: React.FC = () => {
  const [vouchers, setVouchers] = useState<PhieuGiamGiaModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [key, setKey] = useState("");
  const seacrhTimeout = useRef<NodeJS.Timeout | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchData = async () => {
        try {
          setLoading(true);
          const res = await LayToanBoPhieuGiamGiaHandle();
          if (isActive) {
            setVouchers(res.data);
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

  const handleSearch = (text: string) => {
    setKey(text);
    if (seacrhTimeout.current) {
      clearTimeout(seacrhTimeout.current);
    }
    seacrhTimeout.current = setTimeout(async () => {
      if (text.trim() === "") {
        const res = await LayToanBoPhieuGiamGiaHandle();
        setVouchers(res.data);
        return;
      }
      try {
        setLoading(true);
        const res = await TimPhieuGiamGiahandle(text);
        setVouchers(res.data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }, 500);
  };

  const ApplyVoucher = async (id: number) => {
    try {
      const data = await ApplyVoucherHandle(id);

      if (data.statusCode === 200) {
        ShowToast(data.statusCode, data.message);

        const res = await LayToanBoPhieuGiamGiaHandle();
        setVouchers(res.data); // cập nhật lại UI
      } else {
        ShowToast(data.statusCode, data.message);
      }
    } catch (error: any) {
      ShowToast(222, error.message);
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
          <Text style={styles.headerTitle}>Kho Voucher</Text>
          <Text style={styles.headerSubtitle}>
            Săn mã giảm giá, bay thả ga!
          </Text>

          {/* Search Box */}
          <View style={styles.searchBox}>
            <Ionicons name="pricetag-outline" size={20} color="#6c757d" />
            <TextInput
              style={styles.searchInput}
              placeholder="Nhập mã giảm giá..."
              placeholderTextColor="#adb5bd"
              value={key}
              onChangeText={handleSearch}
            />
            <TouchableOpacity style={styles.searchButton}>
              <Ionicons name="search" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>

      {/* Content */}
      <View style={styles.bodyContainer}>
        <Text style={styles.sectionTitle}>Danh sách mã giảm giá</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#4c669f" style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            data={vouchers}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <VoucherItem
                id={item.id}
                code={item.maGiamGia}
                title={item.noiDung ?? item.maGiamGia}
                date={item.ngayKetThuc}
                min={formatGiaTriGiam(item.giaTriGiam)}
                active={item.active}
                onApply={ApplyVoucher}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="ticket-outline" size={50} color="#ccc" />
                <Text style={styles.emptyText}>Chưa có voucher nào</Text>
              </View>
            }
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
};

const VoucherItem = ({
  id,
  title,
  date,
  min,
  code,
  active,
  onApply,
}: {
  id: number;
  title: string;
  date: string;
  min: string;
  code: string;
  active?: boolean;
  onApply: (id: number) => void;
}) => (
  <View style={styles.card}>
    <View style={styles.cardLeft}>
      <View style={[styles.iconBox, !active && styles.iconBoxDisabled]}>
        <Ionicons name="gift-outline" size={24} color="#fff" />
      </View>
    </View>

    <View style={styles.cardContent}>
      <Text style={styles.codeText}>{code}</Text>
      <Text style={styles.cardTitle} numberOfLines={2}>{title}</Text>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={12} color="#666" />
          <Text style={styles.metaText}>{date}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="pricetag-outline" size={12} color="#666" />
          <Text style={styles.metaText}>Giảm: {min}</Text>
        </View>
      </View>
    </View>

    <View style={styles.cardRight}>
      <TouchableOpacity
        style={[
          styles.applyBtn,
          active ? styles.applyActive : styles.applyDisabled,
        ]}
        onPress={() => onApply(id)}
        disabled={!active}
      >
        <Text
          style={[
            styles.applyText,
            active ? { color: "#fff" } : { color: "#999" },
          ]}
        >
          {active ? "Dùng" : "Đã dùng"}
        </Text>
      </TouchableOpacity>
    </View>
  </View>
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
    marginBottom: 20,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
    width: "100%",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: "#333",
  },
  searchButton: {
    backgroundColor: "#4c669f",
    padding: 8,
    borderRadius: 8,
  },
  bodyContainer: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  listContent: {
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
    padding: 12,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardLeft: {
    marginRight: 12,
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#4c669f",
    justifyContent: "center",
    alignItems: "center",
  },
  iconBoxDisabled: {
    backgroundColor: "#ccc",
  },
  cardContent: {
    flex: 1,
  },
  codeText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#4c669f",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 14,
    color: "#333",
    marginBottom: 8,
    fontWeight: "500",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: "#666",
  },
  cardRight: {
    marginLeft: 8,
  },
  applyBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    minWidth: 80,
    alignItems: "center",
  },
  applyActive: {
    backgroundColor: "#4c669f",
  },
  applyDisabled: {
    backgroundColor: "#f1f3f5",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  applyText: {
    fontSize: 12,
    fontWeight: "bold",
  },
});

export default PhieuGiamGiaScreen;
