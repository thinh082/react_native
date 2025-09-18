import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import api from "../services/api";

interface Item {
  id: number;
  ten: string;
}

export default function LabIScreen() {
  const [data, setData] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await api.get<Item[]>("/api/Mobile/LabI"); // <-- Đường dẫn API
      setData(res.data);
    } catch (err) {
      console.log("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()} // khóa duy nhất
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.id}>ID: {item.id}</Text>
            <Text style={styles.name}>{item.ten}</Text>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  item: { padding: 12, flexDirection: "row", justifyContent: "space-between" },
  id: { fontWeight: "bold", color: "#333" },
  name: { color: "#555" },
  separator: { height: 1, backgroundColor: "#eee" },
});
