import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

export default function SeatSelectionScreen() {
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);

  const gheThuongGia = [
    { id: "1", booked: true },
    { id: "2", booked: false },
    { id: "3", booked: false },
    { id: "4", booked: false },
    { id: "5", booked: true },
    { id: "6", booked: true },
    { id: "7", booked: false },
    { id: "8", booked: false },
    { id: "9", booked: true },
    { id: "10", booked: false },
    { id: "11", booked: false },
    { id: "12", booked: true },
  ];

  const ghePhoThong = [
    { id: "13", booked: true },
    { id: "14", booked: false },
    { id: "15", booked: false },
    { id: "16", booked: false },
    { id: "17", booked: false },
    { id: "18", booked: false },
    { id: "19", booked: false },
    { id: "20", booked: true },
    { id: "21", booked: false },
    { id: "22", booked: false },
    { id: "23", booked: false },
    { id: "24", booked: false },
  ];

  const renderSeat = ({ item }: { item: any }) => {
    const isSelected = selectedSeat === item.id;
    const seatStyle = [
      styles.seat,
      item.booked && styles.bookedSeat,
      !item.booked && isSelected && styles.selectedSeat,
      !item.booked && !isSelected && styles.availableSeat,
    ];

    return (
      <TouchableOpacity
        style={seatStyle}
        disabled={item.booked}
        onPress={() => setSelectedSeat(item.id)}
      >
        <Text style={styles.seatText}>{item.id}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Chọn ghế ngồi</Text>

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendColor, { backgroundColor: "#D1D5DB" }]}
            />
            <Text style={styles.legendLabel}>Đã đặt</Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendColor, { backgroundColor: "#4A90E2" }]}
            />
            <Text style={styles.legendLabel}>Còn trống</Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendColor, { backgroundColor: "#FF9800" }]}
            />
            <Text style={styles.legendLabel}>Ghế của bạn</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Hạng Thương Gia */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hạng Thương Gia</Text>
          <FlatList
            data={gheThuongGia}
            renderItem={renderSeat}
            keyExtractor={(item) => item.id}
            numColumns={4}
            scrollEnabled={false}
          />
        </View>

        {/* Hạng Phổ Thông */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hạng Phổ Thông</Text>
          <FlatList
            data={ghePhoThong}
            renderItem={renderSeat}
            keyExtractor={(item) => item.id}
            numColumns={4}
            scrollEnabled={false}
          />
        </View>

        {/* Nút xác nhận */}
        <View style={styles.buttonWrapper}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.confirmButton}
            onPress={() =>
              alert(
                selectedSeat
                  ? `Xác nhận thanh toán cho ghế ${selectedSeat}`
                  : "Vui lòng chọn ghế trước khi thanh toán"
              )
            }
          >
            <Text style={styles.confirmText}>Xác nhận thanh toán</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFF",
  },
  header: {
    backgroundColor: "#4A90E2",
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    paddingTop: 60,
    paddingBottom: 30,
    alignItems: "center",
  },
  headerText: {
    fontSize: 20,
    color: "#fff",
    fontWeight: "600",
    marginBottom: 20,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 10,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 5,
  },
  legendLabel: {
    color: "#fff",
    fontSize: 14,
  },
  scrollContainer: {
    paddingVertical: 20,
    alignItems: "center",
  },
  section: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 15,
    marginBottom: 25,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 10,
  },
  seat: {
    width: 60,
    height: 60,
    margin: 8,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  seatText: {
    fontWeight: "600",
    color: "#fff",
  },
  bookedSeat: {
    backgroundColor: "#D1D5DB",
  },
  availableSeat: {
    backgroundColor: "#4A90E2",
  },
  selectedSeat: {
    backgroundColor: "#FF9800",
  },
  buttonWrapper: {
    width: "100%",
    alignItems: "center",
    marginBottom: 30,
  },
  confirmButton: {
    width: "85%",
    backgroundColor: "#4A90E2",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#4A90E2",
    shadowOpacity: 0.35,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
    borderWidth: 1,
    borderColor: "#81C6F8",
  },
  confirmText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.5,
    textShadowColor: "rgba(0,0,0,0.15)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
});
