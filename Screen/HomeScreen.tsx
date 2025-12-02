import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  Platform,
  StatusBar,
} from "react-native";
import {
  Ionicons,
  MaterialCommunityIcons,
  FontAwesome5,
} from "@expo/vector-icons";
import { ThongTinCoBanHandle } from "../services/thongtin";
import { LinearGradient } from "expo-linear-gradient";

const flight = [
  {
    id: "1",
    name: "Vietnam Airlines",
    code: "VN123",
    from: "Hà Nội",
    fromCode: "HAN",
    to: "TP. HCM",
    toCode: "SGN",
    price: "1.500.000đ",
    time: "08:30 - 10:40",
    duration: "2h 10m",
    logo: require("../assets/logo-khong-background2.png"), // Placeholder or specific airline logo if available
  },
  {
    id: "2",
    name: "Bamboo Airways",
    code: "QH456",
    from: "Đà Nẵng",
    fromCode: "DAD",
    to: "Hà Nội",
    toCode: "HAN",
    price: "1.200.000đ",
    time: "13:00 - 14:20",
    duration: "1h 20m",
    logo: require("../assets/logo-khong-background2.png"),
  },
  {
    id: "3",
    name: "VietJet Air",
    code: "VJ789",
    from: "TP. HCM",
    fromCode: "SGN",
    to: "Phú Quốc",
    toCode: "PQC",
    price: "950.000đ",
    time: "09:15 - 10:15",
    duration: "1h 00m",
    logo: require("../assets/logo-khong-background2.png"),
  },
  {
    id: "4",
    name: "Vietnam Airlines",
    code: "VN124",
    from: "Hà Nội",
    fromCode: "HAN",
    to: "Đà Nẵng",
    toCode: "DAD",
    price: "1.100.000đ",
    time: "15:30 - 16:50",
    duration: "1h 20m",
    logo: require("../assets/logo-khong-background2.png"),
  },
];

type FlightCardProps = {
  item: (typeof flight)[0];
};

const FlightCard: React.FC<FlightCardProps> = ({ item }) => {
  return (
    <View style={styles.card}>
      {/* Header Card: Airline Info & Price */}
      <View style={styles.cardHeader}>
        <View style={styles.airlineInfo}>
          <View style={styles.logoContainer}>
            <Ionicons name="airplane" size={20} color="#fff" />
          </View>
          <View>
            <Text style={styles.airlineName}>{item.name}</Text>
            <Text style={styles.flightCode}>{item.code}</Text>
          </View>
        </View>
        <Text style={styles.price}>{item.price}</Text>
      </View>

      {/* Route Info */}
      <View style={styles.routeContainer}>
        {/* From */}
        <View style={styles.locationContainer}>
          <Text style={styles.airportCode}>{item.fromCode}</Text>
          <Text style={styles.city}>{item.from}</Text>
          <Text style={styles.time}>{item.time.split(" - ")[0]}</Text>
        </View>

        {/* Duration & Icon */}
        <View style={styles.durationContainer}>
          <Text style={styles.durationText}>{item.duration}</Text>
          <View style={styles.lineWrapper}>
            <View style={styles.line} />
            <Ionicons name="airplane" size={16} color="#4c669f" />
            <View style={styles.line} />
          </View>
          <Text style={styles.directText}>Bay thẳng</Text>
        </View>

        {/* To */}
        <View style={[styles.locationContainer, { alignItems: "flex-end" }]}>
          <Text style={styles.airportCode}>{item.toCode}</Text>
          <Text style={styles.city}>{item.to}</Text>
          <Text style={styles.time}>{item.time.split(" - ")[1]}</Text>
        </View>
      </View>

      {/* Footer: Action */}
      <TouchableOpacity style={styles.bookButton}>
        <Text style={styles.bookButtonText}>Đặt vé ngay</Text>
      </TouchableOpacity>
    </View>
  );
};

const HomeScreen: React.FC = () => {
  const [tenKh, setTenKh] = useState("Bạn");

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const userInfo = await ThongTinCoBanHandle();
        if (userInfo?.statusCode === 200 && userInfo.data.tenKh) {
          setTenKh(userInfo.data.tenKh);
        }
      } catch (error) {
        console.log("Lỗi khi load thông tin người dùng:", error);
      }
    };

    fetchUserInfo();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header Gradient */}
      <View style={styles.headerContainer}>
        <LinearGradient
          colors={["#4c669f", "#3b5998", "#192f6a"]}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>Xin chào, {tenKh} 👋</Text>
              <Text style={styles.title}>Bạn muốn đi đâu hôm nay?</Text>
            </View>
            <TouchableOpacity style={styles.bellButton}>
              <MaterialCommunityIcons name="bell-outline" size={24} color="#fff" />
              <View style={styles.badge} />
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={20} color="#6c757d" />
              <TextInput
                placeholder="Tìm kiếm chuyến bay..."
                placeholderTextColor="#adb5bd"
                style={styles.searchInput}
              />
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Content */}
      <View style={styles.bodyContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Chuyến bay phổ biến</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>Xem tất cả</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={flight}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <FlightCard item={item} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      </View>
    </View>
  );
};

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
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 16,
    color: "#e0e0e0",
    fontWeight: "500",
  },
  title: {
    fontSize: 22,
    color: "#fff",
    fontWeight: "bold",
    marginTop: 5,
  },
  bellButton: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: 10,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ff6b6b",
  },
  searchContainer: {
    marginTop: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 50,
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
  bodyContainer: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  seeAll: {
    fontSize: 14,
    color: "#4c669f",
    fontWeight: "600",
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f3f5",
    paddingBottom: 10,
  },
  airlineInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#4c669f",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  airlineName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  flightCode: {
    fontSize: 12,
    color: "#888",
  },
  price: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ff6b6b",
  },
  routeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  locationContainer: {
    flex: 1,
  },
  airportCode: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  city: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  time: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  durationContainer: {
    alignItems: "center",
    flex: 1,
  },
  durationText: {
    fontSize: 12,
    color: "#888",
    marginBottom: 4,
  },
  lineWrapper: {
    flexDirection: "row",
    alignItems: "center",
    width: "80%",
    justifyContent: "center",
  },
  line: {
    height: 1,
    backgroundColor: "#ccc",
    flex: 1,
  },
  directText: {
    fontSize: 10,
    color: "#4c669f",
    marginTop: 4,
    backgroundColor: "#e0f2fe",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  bookButton: {
    backgroundColor: "#f1f3f5",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  bookButtonText: {
    color: "#4c669f",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default HomeScreen;
