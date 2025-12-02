import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
  StatusBar,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { FlightStackParamList } from "../../Types/NavigationTypes";
import {
  LayDanhSachChuyenBay,
  ChuyenBayModel,
  TimChuyenBayRequest,
} from "../../services/chuyenbay";
import { formatTimeByAirport } from "../../utils/timezoneConverter";
import { LinearGradient } from "expo-linear-gradient";

type Props = NativeStackScreenProps<FlightStackParamList, "Test2">;

export default function DanhSachChuyenBayScreen({ route, navigation }: Props) {
  const {
    IdLoaiVe,
    IdHangBay,
    MaSanBayDi,
    MaSanBayDen,
    NgayDi,
    GiaMin,
    GiaMax,
    idTienNghi,
  } = route.params;

  const [chuyenBayList, setChuyenBayList] = useState<ChuyenBayModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Animation values
  const routeBoxOpacity = useRef(new Animated.Value(0)).current;
  const routeBoxTranslateY = useRef(new Animated.Value(-20)).current;
  const dateContainerOpacity = useRef(new Animated.Value(0)).current;
  const dateContainerTranslateY = useRef(new Animated.Value(-10)).current;
  const cardAnimations = useRef<Animated.Value[]>([]).current;
  const dateItemScales = useRef<Animated.Value[]>([]).current;

  // Helper functions
  const formatDateToDDMMYYYY = (date: Date) => {
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const getDayName = (date: Date) => {
    const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    return days[date.getDay()];
  };

  const getTodayString = () => {
    const today = new Date();
    return formatDateToDDMMYYYY(today);
  };

  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());

  const generateDateOptions = () => {
    const dates = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        date: date,
        dateString: formatDateToDDMMYYYY(date),
        dayName: getDayName(date),
        dayNumber: date.getDate().toString().padStart(2, "0"),
      });
    }
    return dates;
  };

  const dateOptions = generateDateOptions();

  useEffect(() => {
    fetchChuyenBay();
  }, [selectedDate]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(routeBoxOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(routeBoxTranslateY, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.parallel([
      Animated.timing(dateContainerOpacity, {
        toValue: 1,
        duration: 500,
        delay: 200,
        useNativeDriver: true,
      }),
      Animated.timing(dateContainerTranslateY, {
        toValue: 0,
        duration: 500,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    if (chuyenBayList.length > 0 && !loading) {
      cardAnimations.length = 0;

      chuyenBayList.forEach((_, index) => {
        cardAnimations[index] = new Animated.Value(0);
      });

      cardAnimations.forEach((anim, index) => {
        Animated.timing(anim, {
          toValue: 1,
          duration: 400,
          delay: index * 100,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [chuyenBayList, loading]);

  const fetchChuyenBay = async () => {
    try {
      setLoading(true);
      setError(null);

      const idTienNghiString: string =
        idTienNghi && typeof idTienNghi === "string" ? idTienNghi : "";

      const searchParams: TimChuyenBayRequest = {
        IdLoaiVe,
        IdHangBay,
        MaSanBayDi,
        MaSanBayDen,
        NgayDi: selectedDate,
        GiaMin,
        GiaMax,
        idTienNghi: idTienNghiString,
      };

      const response = await LayDanhSachChuyenBay(searchParams);

      if (response.statusCode === 200) {
        setChuyenBayList(response.data);
      } else {
        setError(
          response.message || "Có lỗi xảy ra khi tải danh sách chuyến bay"
        );
      }
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        "Có lỗi xảy ra khi tải danh sách chuyến bay";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateTimeString: string, maSanBay: string) => {
    return formatTimeByAirport(dateTimeString, maSanBay, {
      locale: "vi-VN",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const renderChuyenBayItem = (chuyenBay: ChuyenBayModel, index: number) => {
    if (!cardAnimations[index]) {
      cardAnimations[index] = new Animated.Value(0);
    }
    const cardAnim = cardAnimations[index];

    const cardAnimatedStyle = {
      opacity: cardAnim,
      transform: [
        {
          translateY: cardAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [30, 0],
          }),
        },
      ],
    };

    return (
      <Animated.View style={[styles.flightCard, cardAnimatedStyle]}>
        {chuyenBay.lichBay.map((lich, index) => (
          <TouchableOpacity
            key={`${chuyenBay.id}-${lich.id}-${index}`}
            style={styles.lichBayItem}
            activeOpacity={0.7}
            onPress={() => {
              Alert.alert(
                "Chọn chuyến bay",
                `Bạn đã chọn chuyến bay ${chuyenBay.hangBay.tenHang
                } lúc ${formatTime(
                  lich.thoiGianOsanBayDiUtc,
                  chuyenBay.sanBayDi.maSanBayDi
                )}`,
                [
                  { text: "Hủy", style: "cancel" },
                  {
                    text: "Xác nhận",
                    onPress: () => {
                      if (!lich.idTuyenBay || lich.idTuyenBay <= 0) {
                        Alert.alert(
                          "Lỗi",
                          "Thông tin tuyến bay không hợp lệ. Vui lòng thử lại."
                        );
                        return;
                      }

                      navigation.navigate("GheNgoi", {
                        idTuyenBay: lich.idTuyenBay,
                        idChuyenBay: chuyenBay.id,
                        idLichBay: lich.id,
                        chuyenBayInfo: {
                          hangBay: chuyenBay.hangBay.tenHang,
                          sanBayDi: chuyenBay.sanBayDi.ten,
                          sanBayDen: chuyenBay.sanBayDen.ten,
                          thoiGianDi: formatTime(
                            lich.thoiGianOsanBayDiUtc,
                            chuyenBay.sanBayDi.maSanBayDi
                          ),
                          thoiGianDen: formatTime(
                            lich.thoiGianOsanBayDenUtc,
                            chuyenBay.sanBayDen.maSanBayDen
                          ),
                          maSanBayDi: chuyenBay.sanBayDi.maSanBayDi,
                          maSanBayDen: chuyenBay.sanBayDen.maSanBayDen,
                          gia: lich.gia,
                        },
                        idLoaiVe: IdLoaiVe,
                      });
                    },
                  },
                ]
              );
            }}
          >
            {/* Header: Airline & Price */}
            <View style={styles.cardHeader}>
              <View style={styles.airlineInfo}>
                <Ionicons name="airplane" size={16} color="#4c669f" />
                <Text style={styles.airlineName}>{chuyenBay.hangBay.tenHang}</Text>
              </View>
              <Text style={styles.priceHighlight}>
                {lich.gia
                  ? `${lich.gia.toLocaleString("vi-VN")} đ`
                  : "Liên hệ"}
              </Text>
            </View>

            <View style={styles.divider} />

            {/* Flight Route & Time */}
            <View style={styles.flightRouteContainer}>
              <View style={styles.airportColumn}>
                <Text style={styles.timeText}>
                  {formatTime(
                    lich.thoiGianOsanBayDiUtc,
                    chuyenBay.sanBayDi.maSanBayDi
                  )}
                </Text>
                <Text style={styles.airportCode}>{chuyenBay.sanBayDi.maSanBayDi}</Text>
                <Text style={styles.airportName} numberOfLines={1}>{chuyenBay.sanBayDi.ten}</Text>
              </View>

              <View style={styles.flightDuration}>
                <Text style={styles.durationText}>Bay thẳng</Text>
                <View style={styles.flightLineContainer}>
                  <View style={styles.flightLine} />
                  <Ionicons name="airplane" size={14} color="#cbd5e1" style={styles.flightIcon} />
                </View>
              </View>

              <View style={[styles.airportColumn, { alignItems: 'flex-end' }]}>
                <Text style={styles.timeText}>
                  {formatTime(
                    lich.thoiGianOsanBayDenUtc,
                    chuyenBay.sanBayDen.maSanBayDen
                  )}
                </Text>
                <Text style={styles.airportCode}>{chuyenBay.sanBayDen.maSanBayDen}</Text>
                <Text style={styles.airportName} numberOfLines={1}>{chuyenBay.sanBayDen.ten}</Text>
              </View>
            </View>

            {/* Footer: Seats & Amenities */}
            <View style={styles.cardFooter}>
              <View style={styles.seatBadge}>
                <Text style={styles.seatText}>Còn {lich.soLuongGhe || 0} chỗ</Text>
              </View>

              {lich.tenTienIch && lich.tenTienIch.length > 0 && (
                <View style={styles.amenitiesContainer}>
                  {lich.tenTienIch.slice(0, 2).map((tienIch, idx) => (
                    <Text key={idx} style={styles.amenityText}>• {tienIch}</Text>
                  ))}
                  {lich.tenTienIch.length > 2 && (
                    <Text style={styles.amenityText}>+{lich.tenTienIch.length - 2}</Text>
                  )}
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </Animated.View>
    );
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
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Chọn chuyến bay</Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Route Info Box */}
          <Animated.View
            style={[
              styles.routeBox,
              {
                opacity: routeBoxOpacity,
                transform: [{ translateY: routeBoxTranslateY }],
              },
            ]}
          >
            <View style={styles.routeRow}>
              <Text style={styles.routeText}>{MaSanBayDi}</Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" style={{ marginHorizontal: 10 }} />
              <Text style={styles.routeText}>{MaSanBayDen}</Text>
            </View>
            <Text style={styles.routeSubText}>
              {selectedDate} • 1 hành khách • Phổ thông
            </Text>
          </Animated.View>
        </LinearGradient>
      </View>

      {/* Date Selector */}
      <View style={styles.dateSelectorContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateScroll}>
          {dateOptions.map((dateOption, index) => {
            const isSelected = selectedDate === dateOption.dateString;
            return (
              <TouchableOpacity
                key={index}
                style={[styles.dateItem, isSelected && styles.dateItemActive]}
                onPress={() => setSelectedDate(dateOption.dateString)}
                activeOpacity={0.7}
              >
                <Text style={[styles.dateDay, isSelected && styles.dateTextActive]}>
                  {dateOption.dayName}
                </Text>
                <Text style={[styles.dateNumber, isSelected && styles.dateTextActive]}>
                  {dateOption.dayNumber}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Flight List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4c669f" />
          <Text style={styles.loadingText}>Đang tìm chuyến bay...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchChuyenBay}>
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {chuyenBayList.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="airplane-outline" size={64} color="#cbd5e1" />
              <Text style={styles.emptyText}>Không tìm thấy chuyến bay</Text>
              <Text style={styles.emptySubtext}>Vui lòng chọn ngày khác</Text>
            </View>
          ) : (
            chuyenBayList.map((chuyenBay, index) => (
              <View key={chuyenBay.id}>
                {renderChuyenBayItem(chuyenBay, index)}
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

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
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight! + 10 : 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  routeBox: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  routeText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  routeSubText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.9)",
  },
  dateSelectorContainer: {
    marginTop: 10,
    marginBottom: 5,
  },
  dateScroll: {
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  dateItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginHorizontal: 5,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: "transparent",
  },
  dateItemActive: {
    backgroundColor: "#4c669f",
    borderColor: "#4c669f",
  },
  dateDay: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 2,
  },
  dateNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e293b",
  },
  dateTextActive: {
    color: "#fff",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  flightCard: {
    marginBottom: 15,
    marginHorizontal: 20,
  },
  lichBayItem: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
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
    marginBottom: 12,
  },
  airlineInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  airlineName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginLeft: 6,
  },
  priceHighlight: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#e11d48",
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginBottom: 12,
  },
  flightRouteContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  airportColumn: {
    flex: 1,
  },
  timeText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 2,
  },
  airportCode: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748b",
  },
  airportName: {
    fontSize: 12,
    color: "#94a3b8",
  },
  flightDuration: {
    alignItems: "center",
    width: 80,
  },
  durationText: {
    fontSize: 10,
    color: "#64748b",
    marginBottom: 4,
  },
  flightLineContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  flightLine: {
    height: 1,
    backgroundColor: "#cbd5e1",
    flex: 1,
  },
  flightIcon: {
    marginHorizontal: 4,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    padding: 8,
    borderRadius: 8,
  },
  seatBadge: {
    backgroundColor: "#dcfce7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  seatText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#16a34a",
  },
  amenitiesContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  amenityText: {
    fontSize: 11,
    color: "#64748b",
    marginLeft: 6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 50,
  },
  loadingText: {
    marginTop: 10,
    color: "#64748b",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    marginTop: 50,
  },
  errorText: {
    fontSize: 16,
    color: "#ef4444",
    textAlign: "center",
    marginVertical: 15,
  },
  retryButton: {
    backgroundColor: "#4c669f",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#64748b",
    marginTop: 15,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#94a3b8",
    marginTop: 5,
  },
});
