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

  // Debug params
  // console.log("📋 Route params:", route.params);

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

  // Helper functions - phải định nghĩa trước khi sử dụng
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

  // Lấy ngày hôm nay làm mặc định
  const getTodayString = () => {
    const today = new Date();
    return formatDateToDDMMYYYY(today);
  };

  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());

  // Tạo danh sách 7 ngày (hôm nay + 6 ngày tiếp theo)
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

    // Date container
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

      // Xử lý trường hợp idTienNghi có thể là undefined hoặc chuỗi rỗng
      // Backend mong đợi string, không phải string[]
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

      console.log("🔍 Fetching flights with params:", searchParams);
      const response = await LayDanhSachChuyenBay(searchParams);
      console.log("✅ Flights API Response:", response);

      if (response.statusCode === 200) {
        setChuyenBayList(response.data);
        console.log("📊 Flights data:", response.data);
      } else {
        setError(
          response.message || "Có lỗi xảy ra khi tải danh sách chuyến bay"
        );
      }
    } catch (err: any) {
      console.error("❌ Error fetching flights:", err);
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        "Có lỗi xảy ra khi tải danh sách chuyến bay";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Format thời gian theo múi giờ của sân bay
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
        {/* Lịch bay */}
        {chuyenBay.lichBay.map((lich, index) => (
          <TouchableOpacity
            key={`${chuyenBay.id}-${lich.id}-${index}`}
            style={styles.lichBayItem}
            activeOpacity={0.7}
            onPress={() => {
              Alert.alert(
                "Chọn chuyến bay",
                `Bạn đã chọn chuyến bay ${
                  chuyenBay.hangBay.tenHang
                } lúc ${formatTime(
                  lich.thoiGianOsanBayDiUtc,
                  chuyenBay.sanBayDi.maSanBayDi
                )}`,
                [
                  { text: "Hủy", style: "cancel" },
                  {
                    text: "Xác nhận",
                    onPress: () => {
                      // Validate idTuyenBay trước khi navigate
                      if (!lich.idTuyenBay || lich.idTuyenBay <= 0) {
                        Alert.alert(
                          "Lỗi",
                          "Thông tin tuyến bay không hợp lệ. Vui lòng thử lại."
                        );
                        return;
                      }

                      // Navigate to GheNgoi screen with idTuyenBay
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
            {/* Time row */}
            <View style={styles.timeRow}>
              {(() => {
                const timeDi = formatTime(
                  lich.thoiGianOsanBayDiUtc,
                  chuyenBay.sanBayDi.maSanBayDi
                );
                const timeDen = formatTime(
                  lich.thoiGianOsanBayDenUtc,
                  chuyenBay.sanBayDen.maSanBayDen
                );

                return (
                  <>
                    <Text style={styles.time}>{timeDi}</Text>
                    <Ionicons
                      name="airplane-outline"
                      size={20}
                      color="#3b82f6"
                      style={{ marginHorizontal: 10 }}
                    />
                    <Text style={styles.time}>{timeDen}</Text>
                  </>
                );
              })()}
            </View>

            {/* Airport row */}
            <View style={styles.airportRow}>
              <Text style={styles.airport}>{chuyenBay.sanBayDi.ten}</Text>
              <Text style={styles.airport}>{chuyenBay.sanBayDen.ten}</Text>
            </View>

            <View style={styles.line} />

            {/* Info row */}
            <View style={styles.infoRow}>
              <View>
                <Text style={styles.airline}>{chuyenBay.hangBay.tenHang}</Text>
                <Text style={styles.class}>Phổ thông</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={styles.price}>
                  {lich.gia
                    ? `${lich.gia.toLocaleString("vi-VN")} đ/người`
                    : "Liên hệ/người"}
                </Text>
                <Text style={[styles.status, { color: "#16a34a" }]}>
                  Còn {lich.soLuongGhe || 0} chỗ
                </Text>
              </View>
            </View>

            {/* Tiện nghi */}
            {lich.tenTienIch && lich.tenTienIch.length > 0 && (
              <Animated.View
                style={[
                  styles.tienNghiContainer,
                  {
                    opacity: cardAnim.interpolate({
                      inputRange: [0, 0.5, 1],
                      outputRange: [0, 0, 1],
                    }),
                  },
                ]}
              >
                <Ionicons
                  name="star"
                  size={14}
                  color="#f59e0b"
                  style={styles.tienNghiIcon}
                />
                <View style={styles.tienNghiList}>
                  {lich.tenTienIch.map((tienIch, idx) => (
                    <View key={idx} style={styles.tienNghiItem}>
                      <Text style={styles.tienNghiText}>{tienIch}</Text>
                      {idx < lich.tenTienIch!.length - 1 && (
                        <Text style={styles.tienNghiSeparator}> • </Text>
                      )}
                    </View>
                  ))}
                </View>
              </Animated.View>
            )}
          </TouchableOpacity>
        ))}
      </Animated.View>
    );
  };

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
          <Ionicons name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vé chuyến bay</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Route Info */}
      <Animated.View
        style={[
          styles.routeBox,
          {
            opacity: routeBoxOpacity,
            transform: [{ translateY: routeBoxTranslateY }],
          },
        ]}
      >
        <Text style={styles.routeText}>
          <Text style={styles.bold}>{MaSanBayDi} </Text>
          <Ionicons name="arrow-forward" size={14} color="#2563eb" />{" "}
          <Text style={styles.bold}>{MaSanBayDen}</Text>
        </Text>
        <Text style={styles.routeSub}>
          {selectedDate} | 1 hành khách | Hạng phổ thông
        </Text>
      </Animated.View>

      {/* Date Selector */}
      <Animated.View
        style={[
          styles.dateContainer,
          {
            opacity: dateContainerOpacity,
            transform: [{ translateY: dateContainerTranslateY }],
          },
        ]}
      >
        {dateOptions.map((dateOption, index) => {
          if (!dateItemScales[index]) {
            dateItemScales[index] = new Animated.Value(1);
          }

          const handleDatePress = () => {
            // 点击动画
            Animated.sequence([
              Animated.timing(dateItemScales[index], {
                toValue: 0.9,
                duration: 100,
                useNativeDriver: true,
              }),
              Animated.timing(dateItemScales[index], {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
              }),
            ]).start();

            setSelectedDate(dateOption.dateString);
          };

          return (
            <Animated.View
              key={index}
              style={[
                styles.dateItem,
                selectedDate === dateOption.dateString && styles.dateItemActive,
                { transform: [{ scale: dateItemScales[index] }] },
              ]}
            >
              <TouchableOpacity
                onPress={handleDatePress}
                style={{ width: "100%", alignItems: "center" }}
              >
                <Text
                  style={[
                    styles.dateDay,
                    selectedDate === dateOption.dateString &&
                      styles.dateDayActive,
                  ]}
                >
                  {dateOption.dayName}
                </Text>
                <Text
                  style={[
                    styles.dateNumber,
                    selectedDate === dateOption.dateString &&
                      styles.dateNumberActive,
                  ]}
                >
                  {dateOption.dayNumber}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </Animated.View>

      {/* Danh sách chuyến bay */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {chuyenBayList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="airplane-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>
              Không tìm thấy chuyến bay phù hợp
            </Text>
            <Text style={styles.emptySubtext}>
              Vui lòng thử lại với thông tin khác
            </Text>
          </View>
        ) : (
          chuyenBayList.map((chuyenBay, index) => (
            <View key={chuyenBay.id}>
              {renderChuyenBayItem(chuyenBay, index)}
            </View>
          ))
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
  scrollView: {
    flex: 1,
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
  lichBayItem: {
    backgroundColor: "#f8fafc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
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
  tienNghiContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  tienNghiIcon: {
    marginRight: 6,
  },
  tienNghiList: {
    flexDirection: "row",
    flexWrap: "wrap",
    flex: 1,
  },
  tienNghiItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  tienNghiText: {
    fontSize: 12,
    color: "#64748b",
  },
  tienNghiSeparator: {
    fontSize: 12,
    color: "#cbd5e1",
  },
});
