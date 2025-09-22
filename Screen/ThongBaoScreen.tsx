import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";

const ThongBaoScreen: React.FC = () => {
  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <Text style={styles.header}>Thông Báo</Text>

      <Text style={styles.subHeader}>Previously</Text>

      {/* List Notifications */}
      <NotificationItem
        title="Vista rewards club...."
        date="Dec 16, 2023"
        message="Earn Points without making a purchase. Complete your first mission today!"
      />
      <NotificationItem
        title="The Vista rewards cl..."
        date="Dec 12, 2023"
        message="Keep paying with Vista to boost your points and unlock rewards. It’s as simple as that."
      />
      <NotificationItem
        title="The Vista rewards cl..."
        date="Dec 8, 2023"
        message="Now you’re a member of Vista rewards club, start picking up points with every purchase."
      />
    </ScrollView>
  );
};

const NotificationItem = ({
  title,
  date,
  message,
}: {
  title: string;
  date: string;
  message: string;
}) => (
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
    <View style={styles.dot} />
  </View>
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
  tipBox: {
    backgroundColor: "#000",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  tipText: { color: "#fff", textAlign: "center", fontWeight: "500" },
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
