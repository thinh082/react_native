import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Flight = {
  id: number;
  from: string;
  to: string;
  departTime: string;
  arriveTime: string;
  airline: string;
  price: string;
  classType: string;
  status: string;
  color: string;
};

export default function TicketFlightScreen() {
  const [selectedDate, setSelectedDate] = useState("Mon");

  const flights: Flight[] = [
    {
      id: 1,
      from: "Islamabad",
      to: "Lahore",
      departTime: "10:00 PM",
      arriveTime: "2:00 AM",
      airline: "PIA",
      price: "10,000 PKR",
      classType: "Phổ thông",
      status: "Còn chỗ",
      color: "#16a34a",
    },
    {
      id: 2,
      from: "Islamabad",
      to: "Lahore",
      departTime: "08:45 PM",
      arriveTime: "12:15 AM",
      airline: "Lion Air",
      price: "12,000 PKR",
      classType: "Phổ thông",
      status: "Còn 5 vé",
      color: "#dc2626",
    },
  ];

  const days = [
    { day: "Th7", date: "08" },
    { day: "CN", date: "09" },
    { day: "Th2", date: "10" },
    { day: "Th3", date: "11" },
    { day: "Th4", date: "12" },
    { day: "Th5", date: "13" },
    { day: "Th6", date: "14" },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Ionicons name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vé chuyến bay</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Route Info */}
      <View style={styles.routeBox}>
        <Text style={styles.routeText}>
          <Text style={styles.bold}>Lahore </Text>
          <Ionicons name="arrow-forward" size={14} color="#2563eb" />{" "}
          <Text style={styles.bold}>Islamabad</Text>
        </Text>
        <Text style={styles.routeSub}>
          Thứ Hai, 10 Tháng 10 2025 | 1 hành khách | Hạng phổ thông
        </Text>
      </View>

      {/* Date selector */}
      <View style={styles.dateContainer}>
        {days.map((d) => (
          <TouchableOpacity
            key={d.date}
            style={[
              styles.dateItem,
              selectedDate === d.day && styles.dateItemActive,
            ]}
            onPress={() => setSelectedDate(d.day)}
          >
            <Text
              style={[
                styles.dateDay,
                selectedDate === d.day && styles.dateDayActive,
              ]}
            >
              {d.day}
            </Text>
            <Text
              style={[
                styles.dateNumber,
                selectedDate === d.day && styles.dateNumberActive,
              ]}
            >
              {d.date}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Flight list */}
      {flights.map((flight) => (
        <View key={flight.id} style={styles.flightCard}>
          <View style={styles.timeRow}>
            <Text style={styles.time}>{flight.departTime}</Text>
            <Ionicons
              name="airplane-outline"
              size={20}
              color="#3b82f6"
              style={{ marginHorizontal: 10 }}
            />
            <Text style={styles.time}>{flight.arriveTime}</Text>
          </View>

          <View style={styles.airportRow}>
            <Text style={styles.airport}>{flight.from}</Text>
            <Text style={styles.airport}>{flight.to}</Text>
          </View>

          <View style={styles.line} />

          <View style={styles.infoRow}>
            <View>
              <Text style={styles.airline}>{flight.airline}</Text>
              <Text style={styles.class}>{flight.classType}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.price}>{flight.price}/người</Text>
              <Text style={[styles.status, { color: flight.color }]}>
                {flight.status}
              </Text>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 10,
    backgroundColor: "#fff",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },
  routeBox: {
    backgroundColor: "#e0f2fe",
    marginHorizontal: 20,
    marginTop: 10,
    padding: 15,
    borderRadius: 12,
  },
  routeText: {
    fontSize: 16,
    color: "#2563eb",
    textAlign: "center",
  },
  routeSub: {
    textAlign: "center",
    fontSize: 12,
    color: "#64748b",
    marginTop: 4,
  },
  bold: {
    fontWeight: "700",
  },
  dateContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginHorizontal: 10,
    marginTop: 15,
  },
  dateItem: {
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  dateItemActive: {
    backgroundColor: "#3b82f6",
  },
  dateDay: {
    fontSize: 12,
    color: "#64748b",
  },
  dateNumber: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
  },
  dateDayActive: {
    color: "#fff",
  },
  dateNumberActive: {
    color: "#fff",
  },
  flightCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginHorizontal: 20,
    marginTop: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  time: {
    fontWeight: "700",
    color: "#0f172a",
    fontSize: 14,
  },
  airportRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
    marginHorizontal: 15,
  },
  airport: {
    color: "#64748b",
    fontSize: 12,
  },
  line: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  airline: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111",
  },
  class: {
    fontSize: 12,
    color: "#64748b",
  },
  price: {
    fontSize: 14,
    color: "#2563eb",
    fontWeight: "700",
  },
  status: {
    fontSize: 12,
  },
});
