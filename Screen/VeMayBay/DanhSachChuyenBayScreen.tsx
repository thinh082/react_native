import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { FlightStackParamList } from "../../Types/NavigationTypes";
import { LayDanhSachChuyenBay, ChuyenBayModel, TimChuyenBayRequest } from "../../services/chuyenbay";

type Props = NativeStackScreenProps<FlightStackParamList, "Test2">;

export default function DanhSachChuyenBayScreen({ route, navigation }: Props) {
  const { IdLoaiVe, IdHangBay, MaSanBayDi, MaSanBayDen, NgayDi } = route.params;
  
  const [chuyenBayList, setChuyenBayList] = useState<ChuyenBayModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchChuyenBay();
  }, []);

  const fetchChuyenBay = async () => {
    try {
      setLoading(true);
      const searchParams: TimChuyenBayRequest = {
        IdLoaiVe,
        IdHangBay,
        MaSanBayDi,
        MaSanBayDen,
        NgayDi,
      };

      const response = await LayDanhSachChuyenBay(searchParams);
      
      if (response.statusCode === 200) {
        setChuyenBayList(response.data);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError("Có lỗi xảy ra khi tải danh sách chuyến bay");
      console.error("Error fetching flights:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateTimeString: string) => {
    const date = new Date(dateTimeString);
    return date.toLocaleTimeString('vi-VN', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const formatDate = (dateTimeString: string) => {
    const date = new Date(dateTimeString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const renderChuyenBayItem = (chuyenBay: ChuyenBayModel) => (
    <View key={chuyenBay.id} style={styles.flightCard}>
      {/* Header chuyến bay */}
      <View style={styles.flightHeader}>
        <View style={styles.airlineInfo}>
          <Ionicons name="airplane" size={20} color="#3b82f6" />
          <Text style={styles.airlineName}>{chuyenBay.hangBay.tenHang}</Text>
        </View>
        <View style={styles.routeInfo}>
          <Text style={styles.airportCode}>{chuyenBay.sanBayDi.maSanBayDi.trim()}</Text>
          <Ionicons name="arrow-forward" size={16} color="#6b7280" />
          <Text style={styles.airportCode}>{chuyenBay.sanBayDen.maSanBayDen.trim()}</Text>
        </View>
      </View>

      {/* Thông tin sân bay */}
      <View style={styles.airportInfo}>
        <View style={styles.airportItem}>
          <Text style={styles.airportName}>{chuyenBay.sanBayDi.ten}</Text>
          <Text style={styles.airportCode}>{chuyenBay.sanBayDi.maSanBayDi.trim()}</Text>
        </View>
        <View style={styles.airportItem}>
          <Text style={styles.airportName}>{chuyenBay.sanBayDen.ten}</Text>
          <Text style={styles.airportCode}>{chuyenBay.sanBayDen.maSanBayDen.trim()}</Text>
        </View>
      </View>

      {/* Lịch bay */}
      {chuyenBay.lichBay.map((lich, index) => (
        <View key={lich.id} style={styles.scheduleItem}>
          <View style={styles.timeInfo}>
            <Text style={styles.timeText}>
              {formatTime(lich.thoiGianOsanBayDiUtc)}
            </Text>
            <Text style={styles.dateText}>
              {formatDate(lich.thoiGianOsanBayDiUtc)}
            </Text>
          </View>
          
          <View style={styles.flightDuration}>
            <View style={styles.durationLine} />
            <Text style={styles.durationText}>
              {formatDuration(lich.thoiGianBay)}
            </Text>
          </View>
          
          <View style={styles.timeInfo}>
            <Text style={styles.timeText}>
              {formatTime(lich.thoiGianOsanBayDenUtc)}
            </Text>
            <Text style={styles.dateText}>
              {formatDate(lich.thoiGianOsanBayDenUtc)}
            </Text>
          </View>
        </View>
      ))}

      {/* Nút chọn chuyến bay */}
      <TouchableOpacity 
        style={styles.selectButton}
        onPress={() => {
          Alert.alert("Thông báo", "Chức năng đặt vé sẽ được phát triển");
        }}
      >
        <Text style={styles.selectButtonText}>Chọn chuyến bay</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Đang tải danh sách chuyến bay...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color="#ef4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchChuyenBay}>
          <Text style={styles.retryButtonText}>Thử lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Danh sách chuyến bay</Text>
          <Text style={styles.headerSubtitle}>
            {MaSanBayDi} → {MaSanBayDen} • {NgayDi}
          </Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      {/* Danh sách chuyến bay */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {chuyenBayList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="airplane-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>Không tìm thấy chuyến bay phù hợp</Text>
            <Text style={styles.emptySubtext}>
              Vui lòng thử lại với thông tin khác
            </Text>
          </View>
        ) : (
          chuyenBayList.map(renderChuyenBayItem)
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    backgroundColor: "#3b82f6",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  headerSubtitle: {
    color: "#e0e7ff",
    fontSize: 12,
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
    padding: 15,
  },
  flightCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  flightHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  airlineInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  airlineName: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
  },
  routeInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  airportCode: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6b7280",
  },
  airportInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  airportItem: {
    alignItems: "center",
  },
  airportName: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 2,
  },
  scheduleItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  timeInfo: {
    alignItems: "center",
    flex: 1,
  },
  timeText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
  },
  dateText: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 2,
  },
  flightDuration: {
    flexDirection: "row",
    alignItems: "center",
    flex: 2,
    marginHorizontal: 16,
  },
  durationLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#d1d5db",
  },
  durationText: {
    fontSize: 12,
    color: "#6b7280",
    marginHorizontal: 8,
    backgroundColor: "#f8fafc",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  selectButton: {
    backgroundColor: "#3b82f6",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  selectButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#6b7280",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#6b7280",
    marginTop: 16,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#9ca3af",
    marginTop: 8,
    textAlign: "center",
  },
});
