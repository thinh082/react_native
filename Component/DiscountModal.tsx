import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { LayDanhSachChiTietPhieuGiamGia } from "../services/phieugiamgia";

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (item: any) => void;
}

export default function DiscountModal({ visible, onClose, onSelect }: Props) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    if (visible) {
      setLoading(true);
      LayDanhSachChiTietPhieuGiamGia()
        .then((res) => {
          console.log(res.data2);
          setData(res.data2 || []);
        })
        .finally(() => setLoading(false));
    }
  }, [visible]);

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <Text style={styles.code}>{item.maGiamGia}</Text>
      <Text style={styles.desc}>{item.noiDung}</Text>
      <Text style={styles.expire}>Hạn: {item.ngayKetThuc}</Text>
      <TouchableOpacity style={styles.applyBtn} onPress={() => onSelect(item)}>
        <Text style={styles.applyText}>Chọn</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Chọn Phiếu Giảm Giá</Text>
          {loading ? (
            <ActivityIndicator size="large" color="blue" />
          ) : (
            <FlatList
              data={data}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderItem}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          )}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Đóng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    maxHeight: "80%",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#eee",
  },
  code: { fontSize: 16, fontWeight: "700", marginBottom: 4 },
  desc: { fontSize: 14, color: "#444", marginBottom: 4 },
  expire: { fontSize: 12, color: "#888" },
  applyBtn: {
    marginTop: 10,
    backgroundColor: "#28a745",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  applyText: { color: "#fff", fontWeight: "600" },
  closeBtn: {
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#ccc",
    alignItems: "center",
  },
  closeText: { fontWeight: "600" },
});
