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
  ImageSourcePropType,
} from "react-native";
import {
  Ionicons,
  MaterialCommunityIcons,
  FontAwesome5,
  MaterialIcons,
} from "@expo/vector-icons";
import { ThongTinCoBanHandle } from "../services/thongtin";
const hotels = [
  {
    id: "1",
    name: "Hotel Marina Bay",
    location: "Đà Nẵng",
    price: "1.200.000đ/đêm",
    image: require("../assets/khs1.jpg"),
  },
  {
    id: "2",
    name: "The Reverie Saigon",
    location: "TP. HCM",
    price: "3.500.000đ/đêm",
    image: require("../assets/khs2.jpg"),
  },
  {
    id: "3",
    name: "Vinpearl Resort",
    location: "Nha Trang",
    price: "2.000.000đ/đêm",
    image: require("../assets/khs3.jpg"),
  },
];
const flight = [
  {
    id: "1",
    name: "Vietnam Airlines VN123",
    from: "Hà Nội (HAN)",
    to: "TP. HCM (SGN)",
    price: "1.500.000đ",
    time: "08:30 - 10:40",
  },
  {
    id: "2",
    name: "Bamboo Airways QH456",
    from: "Đà Nẵng (DAD)",
    to: "Hà Nội (HAN)",
    price: "1.200.000đ",
    time: "13:00 - 14:20",
  },
  {
    id: "3",
    name: "VietJet Air VJ789",
    from: "TP. HCM (SGN)",
    to: "Phú Quốc (PQC)",
    price: "950.000đ",
    time: "09:15 - 10:15",
  },
];
type HotelCardProps = {
  name: string;
  location: string;
  price: string;
  image: ImageSourcePropType;
};
type FlightCardProps = {
  name: string;
  from: string;
  to: string;
  price: string;
  time: string;
};
const HotelCard: React.FC<HotelCardProps> = ({
  name,
  location,
  price,
  image,
}) => {
  return (
    <View style={styles.hotelCard}>
      <TouchableOpacity>
        <View>
          <Image source={image} style={styles.hotelImage} resizeMode="cover" />
        </View>
      </TouchableOpacity>
      <Text style={styles.hotelName}>{name}</Text>
      <Text style={styles.hotelLocation}>{location}</Text>
      <Text style={styles.hotelPrice}>{price}</Text>
    </View>
  );
};
const FligthCard: React.FC<FlightCardProps> = ({
  name,
  from,
  to,
  price,
  time,
}) => {
  return (
    <View style={styles.card}>
      {/* Tên chuyến bay */}
      <TouchableOpacity>
        <Text style={styles.name}>{name}</Text>
      </TouchableOpacity>

      {/* Điểm đi và điểm đến */}
      <View style={styles.route}>
        <Text style={styles.from}>{from}</Text>
        <Text style={styles.arrow}>→</Text>
        <Text style={styles.to}>{to}</Text>
      </View>

      {/* Thời gian bay */}
      <Text style={styles.time}>⏰ {time}</Text>

      {/* Giá vé */}
      <Text style={styles.price}>{price}</Text>
    </View>
  );
};
const HomeScreen: React.FC = () => {
  const [tenKh, setTenKh] = useState("user123"); // Default fallback

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const userInfo = await ThongTinCoBanHandle();
        if (userInfo?.statusCode === 200 && userInfo.data.tenKh) {
          setTenKh(userInfo.data.tenKh);
        }
      } catch (error) {
        console.log("Lỗi khi load thông tin người dùng:", error);
        // Giữ giá trị mặc định "user123"
      }
    };
    
    fetchUserInfo();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Hi, {tenKh}</Text>
            <Text style={styles.title}>Dự định hôm nay của bạn là gì?</Text>
          </View>
          <TouchableOpacity style={styles.bellButton} activeOpacity={0.8}>
            <MaterialCommunityIcons
              name="bell-outline"
              size={20}
              color="#111827"
            />
          </TouchableOpacity>
        </View>

        {/* Search - commented as requested */}
        {false && (
          <View style={styles.searchBox}>
            <MaterialCommunityIcons
              name="magnify"
              size={18}
              color="#6B7280"
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Chuyến bay giá rẻ!"
              placeholderTextColor="#A0AEC0"
            />
          </View>
        )}

        {/* Upcoming Trips removed as requested */}

        {/* Category */}
        <Text style={styles.sectionTitle}>Danh Mục</Text>
        <View style={styles.categoryRow}>
          <TouchableOpacity style={styles.categoryBox_flight}>
            <View>
              <Ionicons name="airplane" size={28} color="#fff" />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.categoryBox_hotel}>
            <View>
              <FontAwesome5 name="hotel" size={28} color="#fff" />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.categoryBox_tour}>
            <View>
              <MaterialIcons name="toys" size={28} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Flight Recommendations removed as requested */}

        {/* Popular Hotels */}
        <Text style={styles.sectionTitle}>
          Các khách sạn top tìm kiếm trong tuần!
        </Text>
        <FlatList
          data={hotels}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            return (
              <HotelCard
                name={item.name}
                location={item.location}
                price={item.price}
                image={item.image}
              ></HotelCard>
            );
          }}
          contentContainerStyle={{ paddingRight: 16 }}
        ></FlatList>
        {/* Flight Hotels */}
        <Text style={styles.sectionTitle}>
          Các chuyến bay top tìm kiếm trong tuần!
        </Text>
        <FlatList
          data={flight}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            return (
              <FligthCard
                name={item.name}
                from={item.from}
                to={item.to}
                price={item.price}
                time={item.time}
              ></FligthCard>
            );
          }}
          contentContainerStyle={{ paddingRight: 16 }}
        ></FlatList>
      </ScrollView>

      {/* Bottom navigation removed as requested */}
    </SafeAreaView>
  );
};

// Removed RecommendationCard and related types as per request

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F8FF",
  },
  container: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 12,
  },
  greeting: {
    color: "#8FA0B6",
    fontSize: 16,
    fontWeight: "bold",
  },
  title: {
    color: "#111827",
    fontSize: 20,
    fontWeight: "700",
  },
  bellButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#E7F0FF",
    alignItems: "center",
    justifyContent: "center",
  },
  // removed bellEmoji (no longer used)
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: "#111827",
    fontSize: 14,
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 10,
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  // removed trip/upcoming styles (section deleted)
  categoryRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  categoryBox_flight: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: "#5DB4FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  categoryBox_hotel: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: "#FFB347",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  categoryBox_tour: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: "#FA8072",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  hotelCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 12,
    marginRight: 12,
    width: 200,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  hotelImage: {
    width: "100%",
    height: 120,
    borderRadius: 12,
    backgroundColor: "#E5E7EB",
    marginBottom: 8,
  },
  hotelName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  hotelLocation: {
    fontSize: 12,
    color: "#6B7280",
    marginVertical: 2,
  },
  hotelPrice: {
    fontSize: 12,
    color: "#2563EB",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 8,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
    color: "#1E293B",
  },
  route: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  from: {
    fontSize: 14,
    color: "#475569",
  },
  arrow: {
    marginHorizontal: 8,
    fontSize: 16,
    color: "#94A3B8",
  },
  to: {
    fontSize: 14,
    color: "#475569",
  },
  time: {
    fontSize: 14,
    color: "#0F766E",
    marginBottom: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: "600",
    color: "#EA580C", // màu cam nhạt cho giá vé
  },
});

export default HomeScreen;
