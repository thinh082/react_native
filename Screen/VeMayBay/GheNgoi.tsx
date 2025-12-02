import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
  StatusBar,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { FlightStackParamList } from "../../Types/NavigationTypes";
import {
  LayDanhSachGheNgoi,
  GheNgoiModel,
  SetGheNgoi,
  SetGheNgoiRequest,
  ReleaseSeat,
  ReleaseSeatRequest,
  DanhSachGheNgoiGroupedResponse,
} from "../../services/chuyenbay";
import { signalRService } from "../../services/signalr";
import {
  ThongTinCoBanHandle,
  MiddlewareCCCDHandle,
} from "../../services/thongtin";

type Props = NativeStackScreenProps<FlightStackParamList, "GheNgoi">;

export default function SeatSelectionScreen({ route, navigation }: Props) {
  const rootNavigation = useNavigation();

  const { idTuyenBay, idChuyenBay, idLichBay, chuyenBayInfo, idLoaiVe } =
    route.params || {
      idTuyenBay: 0,
      idChuyenBay: 0,
      idLichBay: 0,
      chuyenBayInfo: {},
      idLoaiVe: 1,
    };

  if (!idTuyenBay || idTuyenBay <= 0) {
    Alert.alert("Lỗi", "Không tìm thấy thông tin tuyến bay", [
      { text: "OK", onPress: () => navigation.goBack() },
    ]);
    return null;
  }

  // Validate idLichBay
  if (!idLichBay || idLichBay <= 0) {
    // console.error("❌ Invalid idLichBay:", idLichBay);
    Alert.alert("Lỗi", "Không tìm thấy thông tin lịch bay", [
      { text: "OK", onPress: () => navigation.goBack() },
    ]);
    return null;
  }

  const [selectedSeats, setSelectedSeats] = useState<Set<string>>(new Set());
  const [selectedGheIds, setSelectedGheIds] = useState<Set<number>>(new Set());
  const [danhSachGhe, setDanhSachGhe] = useState<GheNgoiModel[]>([]);
  const [gheLoaiVe1, setGheLoaiVe1] = useState<GheNgoiModel[]>([]); // Phổ thông
  const [gheLoaiVe3, setGheLoaiVe3] = useState<GheNgoiModel[]>([]); // Thương gia
  const [gheLoaiVe4, setGheLoaiVe4] = useState<GheNgoiModel[]>([]); // Hạng đặc biệt
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settingSeat, setSettingSeat] = useState(false);

  // State cho ghế người khác đang chọn
  const [lockedByOthers, setLockedByOthers] = useState<Set<number>>(new Set());

  // User ID hiện tại để filter SignalR updates
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  // Countdown state
  const [countdown, setCountdown] = useState<number>(0);
  const [showCountdown, setShowCountdown] = useState<boolean>(false);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  // Hàm xử lý chọn/bỏ chọn ghế với API
  const handleSeatSelection = async (ghe: GheNgoiModel) => {
    const isSelected = selectedSeats.has(ghe.soGhe);
    const isLockedByOthers = lockedByOthers.has(ghe.id);
    const isBooked = ghe.idTrangThai === 2;

    // Không cho phép chọn ghế đã được đặt hoặc đang được user khác giữ
    if (isBooked || isLockedByOthers) {
      Alert.alert("Thông báo", "Ghế này không khả dụng");
      return;
    }

    if (isSelected) {
      // Bỏ chọn ghế - gọi ReleaseSeat
      try {
        setSettingSeat(true);

        const request: ReleaseSeatRequest = {
          idGheNgoi: [ghe.id],
          idLichBay: Number(idLichBay),
        };

        const response = await ReleaseSeat(request);

        if (response.statusCode === 200) {
          // Cập nhật local state
          setSelectedSeats((prev) => {
            const newSet = new Set(prev);
            newSet.delete(ghe.soGhe);
            return newSet;
          });
          setSelectedGheIds((prev) => {
            const newSet = new Set(prev);
            newSet.delete(ghe.id);
            return newSet;
          });

          // Nếu không còn ghế nào được chọn, stop countdown
          if (selectedSeats.size <= 1) {
            stopCountdown();
          }
        } else {
          Alert.alert("Lỗi", response.message || "Không thể bỏ chọn ghế");
        }
      } catch (error) {
        // console.error("Error releasing seat:", error);
        Alert.alert("Lỗi", "Không thể bỏ chọn ghế. Vui lòng thử lại.");
      } finally {
        setSettingSeat(false);
      }
    } else {
      // Chọn ghế - gọi SetGheNgoi
      try {
        setSettingSeat(true);

        const request: SetGheNgoiRequest = {
          idGheNgoi: [ghe.id],
          idLichBay: Number(idLichBay), // sửa ở đây
        };

        const response = await SetGheNgoi(request);

        if (response.statusCode === 200) {
          // Cập nhật local state
          setSelectedSeats((prev) => {
            const newSet = new Set([...prev, ghe.soGhe]);

            // Bắt đầu countdown nếu đây là ghế đầu tiên được chọn
            if (prev.size === 0) {
              startCountdown();
            }

            return newSet;
          });
          setSelectedGheIds((prev) => new Set([...prev, ghe.id]));
        } else if (response.statusCode === 409) {
          // Ghế đã bị user khác chọn
          Alert.alert(
            "Thông báo",
            response.message || "Ghế này đã được người khác chọn"
          );
        } else {
          Alert.alert("Lỗi", response.message || "Không thể chọn ghế");
        }
      } catch (error) {
        // console.error("Error setting seat:", error);
        Alert.alert("Lỗi", "Không thể chọn ghế. Vui lòng thử lại.");
      } finally {
        setSettingSeat(false);
      }
    }
  };

  // Hàm bắt đầu countdown
  const startCountdown = () => {
    setCountdown(300);
    setShowCountdown(true);

    // Clear timer cũ nếu có
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
    }

    // Tạo timer mới
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Hết thời gian, reset countdown
          setShowCountdown(false);
          if (countdownRef.current) {
            clearInterval(countdownRef.current);
            countdownRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Hàm dừng countdown
  const stopCountdown = () => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setShowCountdown(false);
    setCountdown(0);
  };

  // Cleanup timer khi component unmount
  useEffect(() => {
    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, []);

  // Lấy userId hiện tại từ API
  useEffect(() => {
    const fetchCurrentUserId = async () => {
      try {
        const userInfo = await ThongTinCoBanHandle();
        if (userInfo?.statusCode === 200 && userInfo.data.idTaiKhoan) {
          setCurrentUserId(userInfo.data.idTaiKhoan);
        }
      } catch (error) {
        console.error("Lỗi khi lấy userId:", error);
      }
    };

    fetchCurrentUserId();
  }, []);

  // Kết nối SignalR và lắng nghe real-time updates
  useEffect(() => {
    if (!currentUserId) {
      return;
    }

    const setupSignalR = async () => {
      try {
        // Kết nối đến SignalR hub
        await signalRService.connect(
          "https://audrina-subultimate-ghostily.ngrok-free.dev/hubs/notify"
        );

        // Tham gia group cho chuyến bay này (theo idLichBay)
        const groupName = `Flight_${idLichBay}`;
        await signalRService.joinGroup(groupName);

        // Lắng nghe updates từ server
        signalRService.onReceiveGheNgoiUpdate((data) => {
          const updateUserId = data.userId || data.UserId;
          if (updateUserId === currentUserId) {
            // console.log('ℹ️ Ghế của chính mình, bỏ qua');
            return;
          }

          const seatIds = data.seats || data.Seats;
          const status = data.idTrangThai || data.IdTrangThai;

          if (seatIds && Array.isArray(seatIds)) {
            if (status === 2) {
              // console.log('🟢 Ghế bị khóa bởi người khác:', seatIds);
              setLockedByOthers((prev) => new Set([...prev, ...seatIds]));
            } else if (status === 1) {
              // console.log('🔓 Ghế được giải phóng:', seatIds);
              setLockedByOthers((prev) => {
                const newSet = new Set(prev);
                seatIds.forEach((id: number) => newSet.delete(id));
                return newSet;
              });
            }
          }
        });
      } catch (error) {
        // console.error('SignalR setup failed:', error);
      }
    };

    setupSignalR();

    // Cleanup khi component unmount hoặc dependencies thay đổi
    return () => {
      // console.log('Cleanup SignalR');
      const groupName = `Flight_${idLichBay}`;
      signalRService.leaveGroup(groupName);
      signalRService.offReceiveGheNgoiUpdate();
      signalRService.disconnect();
    };
  }, [idLichBay, currentUserId]);

  // Format thời gian countdown
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  // Hàm xử lý xác nhận ghế (chuyển sang màn hình thanh toán)
  const handleConfirmSeats = async () => {
    if (selectedSeats.size === 0) {
      Alert.alert("Thông báo", "Vui lòng chọn ít nhất 1 ghế");
      return;
    }

    // Gọi middlewareCCCD trước khi điều hướng
    try {
      const res = await MiddlewareCCCDHandle();
      if (res.statusCode === 200) {
        // Dừng countdown khi xác nhận
        stopCountdown();

        // Chuyển sang màn hình thanh toán
        const selectedSeatsArray = danhSachGhe
          .filter((g) => selectedGheIds.has(g.id))
          .map((g) => ({ id: g.id, soGhe: g.soGhe, gia: 0 })); // Giá sẽ được tính từ lichBay.gia * số lượng ghế

        navigation.navigate("ThanhToanFlight", {
          idChuyenBay: Number(idChuyenBay || idTuyenBay),
          idTuyenBay: Number(idTuyenBay),
          idLichBay: Number(idLichBay || 0),
          maSanBayDi:
            chuyenBayInfo?.maSanBayDi || chuyenBayInfo?.sanBayDi || "",
          maSanBayDen:
            chuyenBayInfo?.maSanBayDen || chuyenBayInfo?.sanBayDen || "",
          thoiGianDi: chuyenBayInfo?.thoiGianDi || "",
          thoiGianDen: chuyenBayInfo?.thoiGianDen || "",
          selectedSeats: selectedSeatsArray,
          giaLichBay: chuyenBayInfo?.gia || 100000, // Lấy giá từ chuyenBayInfo
        });
      } else {
        // Hiển thị modal cảnh báo
        setModalMessage(
          res.message || "Bạn cần cập nhật thông tin trước khi tiếp tục"
        );
        setShowModal(true);
      }
    } catch (error: any) {
      // console.error("Error calling middlewareCCCD:", error);

      // Kiểm tra nếu error có response data (403, 401, etc.)
      if (error?.response?.data) {
        const errorData = error.response.data;
        const errorMessage =
          errorData.message ||
          errorData.Message ||
          "Bạn cần cập nhật thông tin trước khi tiếp tục";
        setModalMessage(errorMessage);
        setShowModal(true);
      } else {
        // Lỗi mạng hoặc lỗi không xác định
        Alert.alert("Lỗi", "Không thể kiểm tra thông tin. Vui lòng thử lại.");
      }
    }
  };

  const handleModalConfirm = () => {
    setShowModal(false);
    rootNavigation.dispatch(
      CommonActions.navigate({
        name: "Main",
        params: {
          screen: "MainTab",
          params: {
            screen: "Profile",
            params: {
              screen: "CapNhatThongTinMenu",
            },
          },
        },
      })
    );
  };

  const handleModalCancel = () => {
    setShowModal(false);
  };

  // Lấy danh sách ghế từ API
  useEffect(() => {
    const fetchDanhSachGhe = async () => {
      try {
        setLoading(true);
        setError(null);

        // Validate params
        if (!idLichBay || idLichBay <= 0) {
          setError("Thông tin lịch bay không hợp lệ");
          return;
        }
        if (!idTuyenBay || idTuyenBay <= 0) {
          setError("Thông tin tuyến bay không hợp lệ");
          return;
        }

        const numericIdLichBay = Number(idLichBay);
        const numericIdTuyenBay = Number(idTuyenBay);

        console.log(
          "🚀 Fetching seats with idLichBay:",
          numericIdLichBay,
          "idTuyenBay:",
          numericIdTuyenBay
        );
        const response = await LayDanhSachGheNgoi(
          numericIdLichBay,
          numericIdTuyenBay
        );

        if (response.statusCode === 200) {
          const data: any = response.data || {};
          // Hỗ trợ cả lowercase (loaiVe1/3/4) và uppercase (LoaiVe1/3/4)
          const loai1 = data.LoaiVe1 ?? data.loaiVe1 ?? [];
          const loai3 = data.LoaiVe3 ?? data.loaiVe3 ?? [];
          const loai4 = data.LoaiVe4 ?? data.loaiVe4 ?? [];

          if (
            Array.isArray(loai1) ||
            Array.isArray(loai3) ||
            Array.isArray(loai4)
          ) {
            setGheLoaiVe1(Array.isArray(loai1) ? loai1 : []);
            setGheLoaiVe3(Array.isArray(loai3) ? loai3 : []);
            setGheLoaiVe4(Array.isArray(loai4) ? loai4 : []);
            setDanhSachGhe([
              ...(Array.isArray(loai1) ? loai1 : []),
              ...(Array.isArray(loai3) ? loai3 : []),
              ...(Array.isArray(loai4) ? loai4 : []),
            ]);
          } else if (Array.isArray(response.data)) {
            const dataArray = response.data as GheNgoiModel[];
            setDanhSachGhe(dataArray);
            const l1 = dataArray.filter((g: GheNgoiModel) => g.idLoaiVe === 1);
            const l3 = dataArray.filter((g: GheNgoiModel) => g.idLoaiVe === 3);
            const l4 = dataArray.filter((g: GheNgoiModel) => g.idLoaiVe === 4);
            setGheLoaiVe1(l1);
            setGheLoaiVe3(l3);
            setGheLoaiVe4(l4);
          } else {
            setError("Cấu trúc dữ liệu không hợp lệ");
          }
        } else {
          const errorMsg =
            response.message || "Có lỗi xảy ra khi tải danh sách ghế";
          // console.error("❌ API Error:", errorMsg, response);
          setError(errorMsg);
        }
      } catch (err: any) {
        // console.error("❌ Error fetching seats:", err);
        const errorMsg =
          err?.message ||
          err?.response?.data?.message ||
          "Không thể kết nối đến server";
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    fetchDanhSachGhe();
  }, [idLichBay, idTuyenBay]);

  // Phân loại ghế theo yêu cầu API và lọc theo idLoaiVe từ ChuyenBayScreen
  const ghePhoThong = idLoaiVe === 1 ? gheLoaiVe1 : [];
  const gheHangDacBiet = idLoaiVe === 4 ? gheLoaiVe4 : [];
  const gheThuongGia = idLoaiVe === 3 ? gheLoaiVe3 : [];

  // Hàm render ghế đơn lẻ
  const renderSeat = (item: GheNgoiModel) => {
    const isSelected = selectedSeats.has(item.soGhe);
    const isLockedByOthers = lockedByOthers.has(item.id);
    const isBooked = item.idTrangThai === 2;

    let seatColor = "#e2e8f0"; // Available (gray-200)
    let iconName: any = "square-outline";
    let iconColor = "#64748b"; // Text color

    if (isBooked) {
      seatColor = "#cbd5e1"; // Booked (gray-300)
      iconName = "close";
      iconColor = "#94a3b8";
    } else if (isLockedByOthers) {
      seatColor = "#fca5a5"; // Locked (red-300)
      iconName = "lock-closed";
      iconColor = "#ef4444";
    } else if (isSelected) {
      seatColor = "#3b82f6"; // Selected (blue-500)
      iconName = "checkmark";
      iconColor = "#fff";
    } else {
      // Available
      seatColor = "#fff";
      iconName = "square-outline"; // Or a seat icon if available
      iconColor = "#3b82f6";
    }

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.seat,
          { backgroundColor: seatColor, borderColor: isSelected ? "#2563eb" : "#cbd5e1" },
        ]}
        disabled={isBooked || isLockedByOthers || settingSeat}
        onPress={() => handleSeatSelection(item)}
      >
        {settingSeat && isSelected ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <View style={{ alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[styles.seatText, { color: iconColor, fontSize: 10, marginBottom: 2 }]}>{item.soGhe}</Text>
            {/* Optional: Add icon if needed, but text is usually enough for seat maps */}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // Helper function để tìm ghế theo cột
  const findSeatByColumn = (seats: GheNgoiModel[], column: string) => {
    return seats.find((seat) => seat.soGhe.endsWith(column));
  };

  const renderBusinessClass = (seats: GheNgoiModel[]) => {
    const rows: { [key: string]: GheNgoiModel[] } = {};
    seats.forEach((seat) => {
      const rowNumber = seat.soGhe.replace(/[A-D]/g, "");
      if (!rows[rowNumber]) rows[rowNumber] = [];
      rows[rowNumber].push(seat);
    });

    return (
      <View style={styles.seatMap}>
        {Object.keys(rows)
          .sort((a, b) => parseInt(a) - parseInt(b))
          .map((rowNumber) => {
            const rowSeats = rows[rowNumber];
            return (
              <View key={rowNumber} style={styles.seatRow}>
                <View style={styles.seatGroup}>
                  {findSeatByColumn(rowSeats, "A") && renderSeat(findSeatByColumn(rowSeats, "A")!)}
                  {findSeatByColumn(rowSeats, "B") && renderSeat(findSeatByColumn(rowSeats, "B")!)}
                </View>
                <View style={styles.aisle}>
                  <Text style={styles.rowNumber}>{rowNumber}</Text>
                </View>
                <View style={styles.seatGroup}>
                  {findSeatByColumn(rowSeats, "C") && renderSeat(findSeatByColumn(rowSeats, "C")!)}
                  {findSeatByColumn(rowSeats, "D") && renderSeat(findSeatByColumn(rowSeats, "D")!)}
                </View>
              </View>
            );
          })}
      </View>
    );
  };

  const renderEconomyClass = (seats: GheNgoiModel[]) => {
    const rows: { [key: string]: GheNgoiModel[] } = {};
    seats.forEach((seat) => {
      const rowNumber = seat.soGhe.replace(/[A-D]/g, "");
      if (!rows[rowNumber]) rows[rowNumber] = [];
      rows[rowNumber].push(seat);
    });

    return (
      <View style={styles.seatMap}>
        {Object.keys(rows)
          .sort((a, b) => parseInt(a) - parseInt(b))
          .map((rowNumber) => {
            const rowSeats = rows[rowNumber];
            return (
              <View key={rowNumber} style={styles.seatRow}>
                <View style={styles.seatGroup}>
                  {findSeatByColumn(rowSeats, "A") && renderSeat(findSeatByColumn(rowSeats, "A")!)}
                  {findSeatByColumn(rowSeats, "B") && renderSeat(findSeatByColumn(rowSeats, "B")!)}
                </View>
                <View style={styles.aisle}>
                  <Text style={styles.rowNumber}>{rowNumber}</Text>
                </View>
                <View style={styles.seatGroup}>
                  {findSeatByColumn(rowSeats, "C") && renderSeat(findSeatByColumn(rowSeats, "C")!)}
                  {findSeatByColumn(rowSeats, "D") && renderSeat(findSeatByColumn(rowSeats, "D")!)}
                </View>
              </View>
            );
          })}
      </View>
    );
  };

  // Hiển thị loading
  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Đang tải danh sách ghế...</Text>
      </View>
    );
  }

  // Hiển thị lỗi
  if (error) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setError(null);
            setLoading(true);
            const fetchDanhSachGhe = async () => {
              try {
                // Validate params
                if (
                  !idLichBay ||
                  idLichBay <= 0 ||
                  !idTuyenBay ||
                  idTuyenBay <= 0
                ) {
                  setError("Thông tin tuyến bay không hợp lệ");
                  return;
                }

                const numericIdLichBay = Number(idLichBay);
                const numericIdTuyenBay = Number(idTuyenBay);
                // console.log("🚀 Retry fetching seats with idLichBay:", numericIdLichBay, "idTuyenBay:", numericIdTuyenBay);
                const response = await LayDanhSachGheNgoi(
                  numericIdLichBay,
                  numericIdTuyenBay
                );
                if (response.statusCode === 200) {
                  const data: any = response.data || {};
                  const loai1 = data.LoaiVe1 ?? data.loaiVe1 ?? [];
                  const loai3 = data.LoaiVe3 ?? data.loaiVe3 ?? [];
                  const loai4 = data.LoaiVe4 ?? data.loaiVe4 ?? [];
                  if (
                    Array.isArray(loai1) ||
                    Array.isArray(loai3) ||
                    Array.isArray(loai4)
                  ) {
                    setGheLoaiVe1(Array.isArray(loai1) ? loai1 : []);
                    setGheLoaiVe3(Array.isArray(loai3) ? loai3 : []);
                    setGheLoaiVe4(Array.isArray(loai4) ? loai4 : []);
                    setDanhSachGhe([
                      ...(Array.isArray(loai1) ? loai1 : []),
                      ...(Array.isArray(loai3) ? loai3 : []),
                      ...(Array.isArray(loai4) ? loai4 : []),
                    ]);
                  } else if (Array.isArray(response.data)) {
                    const dataArray = response.data as GheNgoiModel[];
                    setDanhSachGhe(dataArray);
                    const l1 = dataArray.filter(
                      (g: GheNgoiModel) => g.idLoaiVe === 1
                    );
                    const l3 = dataArray.filter(
                      (g: GheNgoiModel) => g.idLoaiVe === 3
                    );
                    const l4 = dataArray.filter(
                      (g: GheNgoiModel) => g.idLoaiVe === 4
                    );
                    setGheLoaiVe1(l1);
                    setGheLoaiVe3(l3);
                    setGheLoaiVe4(l4);
                  }
                } else {
                  setError(
                    response.message || "Có lỗi xảy ra khi tải danh sách ghế"
                  );
                }
              } catch (err: any) {
                setError("Không thể kết nối đến server");
              } finally {
                setLoading(false);
              }
            };
            fetchDanhSachGhe();
          }}
        >
          <Text style={styles.retryText}>Thử lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header Gradient */}
      <LinearGradient
        colors={["#4c669f", "#3b5998", "#192f6a"]}
        style={styles.headerGradient}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chọn ghế ngồi</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Route Info in Header */}
        <View style={styles.routeInfo}>
          <Text style={styles.routeText}>
            {chuyenBayInfo?.maSanBayDi || "SGN"}
            <Ionicons name="airplane" size={14} color="#fff" style={{ marginHorizontal: 5 }} />
            {chuyenBayInfo?.maSanBayDen || "HAN"}
          </Text>
          <Text style={styles.flightDate}>
            {chuyenBayInfo?.thoiGianDi ? new Date(chuyenBayInfo.thoiGianDi).toLocaleDateString('vi-VN') : ""}
          </Text>
        </View>
      </LinearGradient>

      {/* Legend Container - Floating Card */}
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: "#e2e8f0", borderColor: "#cbd5e1" }]} />
          <Text style={styles.legendLabel}>Trống</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: "#3b82f6", borderColor: "#2563eb" }]} />
          <Text style={styles.legendLabel}>Đang chọn</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: "#cbd5e1", borderColor: "#94a3b8" }]} >
            <Ionicons name="close" size={12} color="#94a3b8" />
          </View>
          <Text style={styles.legendLabel}>Đã đặt</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: "#fca5a5", borderColor: "#ef4444" }]} >
            <Ionicons name="lock-closed" size={10} color="#ef4444" />
          </View>
          <Text style={styles.legendLabel}>Đang giữ</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Hạng Phổ Thông (LoaiVe1) */}
        {ghePhoThong.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="people" size={20} color="#4c669f" style={{ marginRight: 8 }} />
              <Text style={styles.sectionTitle}>Hạng Phổ Thông</Text>
            </View>
            {renderEconomyClass(ghePhoThong)}
          </View>
        )}

        {/* Hạng Thương Gia (LoaiVe3) */}
        {gheThuongGia.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="star" size={20} color="#FFD700" style={{ marginRight: 8 }} />
              <Text style={styles.sectionTitle}>Hạng Thương Gia</Text>
            </View>
            {renderBusinessClass(gheThuongGia)}
          </View>
        )}

        {/* Hạng Đặc Biệt (LoaiVe4) */}
        {gheHangDacBiet.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="diamond" size={20} color="#9b59b6" style={{ marginRight: 8 }} />
              <Text style={styles.sectionTitle}>Hạng Đặc Biệt</Text>
            </View>
            {renderEconomyClass(gheHangDacBiet)}
          </View>
        )}
      </ScrollView>

      {/* Footer Action Bar */}
      <View style={styles.footer}>
        {selectedSeats.size > 0 ? (
          <View style={styles.footerContent}>
            <View style={styles.selectedInfo}>
              <Text style={styles.selectedLabel}>Ghế đã chọn:</Text>
              <Text style={styles.selectedValues}>{Array.from(selectedSeats).join(", ")}</Text>
              {showCountdown && (
                <Text style={styles.timerText}>Giữ ghế trong: {formatTime(countdown)}</Text>
              )}
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.confirmButton}
              onPress={handleConfirmSeats}
            >
              <LinearGradient
                colors={["#4c669f", "#3b5998"]}
                style={styles.confirmGradient}
              >
                <Text style={styles.confirmText}>Tiếp tục</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.footerEmpty}>
            <Text style={styles.footerHint}>Vui lòng chọn ghế để tiếp tục</Text>
          </View>
        )}
      </View>

      {/* Modal cảnh báo */}
      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={handleModalCancel}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Ionicons name="warning" size={32} color="#f59e0b" />
            </View>
            <Text style={styles.modalTitle}>Thông báo</Text>
            <Text style={styles.modalMessage}>{modalMessage}</Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.modalCancel}
                onPress={handleModalCancel}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.modalConfirm}
                onPress={handleModalConfirm}
              >
                <Text style={styles.modalConfirmText}>Cập nhật ngay</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  headerGradient: {
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight! + 10 : 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    zIndex: 1,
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
  routeInfo: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    padding: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  routeText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    flexDirection: "row",
    alignItems: "center",
  },
  flightDate: {
    color: "#e2e8f0",
    fontSize: 14,
  },
  legendContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: -20,
    paddingVertical: 15,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 2,
    marginBottom: 10,
  },
  legendItem: {
    alignItems: "center",
  },
  legendColor: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    marginBottom: 5,
    justifyContent: "center",
    alignItems: "center",
  },
  legendLabel: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "500",
  },
  scrollContainer: {
    paddingTop: 10,
    paddingBottom: 100, // Space for footer
    alignItems: "center",
  },
  section: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 15,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#334155",
  },
  seatMap: {
    alignItems: "center",
  },
  seatRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  seatGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  aisle: {
    width: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  rowNumber: {
    color: "#94a3b8",
    fontSize: 12,
    fontWeight: "600",
  },
  seat: {
    width: 44,
    height: 44,
    margin: 3,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  seatText: {
    fontWeight: "700",
  },
  seatLoading: {
    position: "absolute",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 30 : 20,
  },
  footerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectedInfo: {
    flex: 1,
    marginRight: 15,
  },
  selectedLabel: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 2,
  },
  selectedValues: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
  },
  timerText: {
    fontSize: 12,
    color: "#ef4444",
    marginTop: 2,
    fontWeight: "500",
  },
  confirmButton: {
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#4c669f",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  confirmGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  confirmText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginRight: 8,
  },
  footerEmpty: {
    alignItems: "center",
    paddingVertical: 10,
  },
  footerHint: {
    color: "#94a3b8",
    fontSize: 14,
    fontStyle: "italic",
  },
  // Loading & Error
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#64748b",
  },
  errorText: {
    fontSize: 16,
    color: "#ef4444",
    textAlign: "center",
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  retryButton: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  modalHeader: {
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 15,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 25,
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  modalConfirm: {
    flex: 1,
    backgroundColor: "#3b82f6",
    paddingVertical: 12,
    borderRadius: 10,
    marginLeft: 8,
    alignItems: "center",
  },
  modalConfirmText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  modalCancel: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    paddingVertical: 12,
    borderRadius: 10,
    marginRight: 8,
    alignItems: "center",
  },
  modalCancelText: {
    color: "#64748b",
    fontWeight: "600",
    fontSize: 15,
  },
});

