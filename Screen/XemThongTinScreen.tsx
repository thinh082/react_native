import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
} from "react-native";

interface Student {
  id: number;
  mssv: string;
  ten: string;
  soDienThoai: string;
}

export default function StudentList() {
  const [data, setData] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("http://10.0.2.2:5231/api/Mobile/LabIII");
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error("Lỗi tải dữ liệu:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  const renderItem = ({ item }: { item: Student }) => (
    <View style={styles.card}>
      <Text style={styles.mssv}>🎓 MSSV: {item.mssv}</Text>
      <Text style={styles.name}>👤 {item.ten}</Text>
      <Text style={styles.phone}>📞 {item.soDienThoai}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Danh sách sinh viên</Text>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F5F9" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    paddingVertical: 20,
    color: "#1A1A1A",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    alignItems: "center", // canh giữa các card
  },
  card: {
    width: "95%",
    backgroundColor: "#ffffff",
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
  },
  mssv: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2D9CDB",
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  phone: {
    fontSize: 16,
    color: "#555",
  },
});
