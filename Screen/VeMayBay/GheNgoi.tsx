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
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { FlightStackParamList } from "../../Types/NavigationTypes";
import { LayDanhSachGheNgoi, GheNgoiModel, SetGheNgoi, SetGheNgoiRequest, ReleaseSeat, ReleaseSeatRequest, DanhSachGheNgoiGroupedResponse } from "../../services/chuyenbay";
import { signalRService } from "../../services/signalr";
import { ThongTinCoBanHandle, MiddlewareCCCDHandle } from "../../services/thongtin";

type Props = NativeStackScreenProps<FlightStackParamList, "GheNgoi">;

export default function SeatSelectionScreen({ route, navigation }: Props) {
  const rootNavigation = useNavigation();
  
  // Debug route params chi tiết
  // console.log("📋 Full route object:", route);
  // console.log("📋 route.params:", route.params);
  // console.log("📋 route.params?.idTuyenBay:", route.params?.idTuyenBay);
  // console.log("📋 typeof route.params?.idTuyenBay:", typeof route.params?.idTuyenBay);
  
  const { idTuyenBay, idChuyenBay, idLichBay, chuyenBayInfo } = route.params || { idTuyenBay: 0, idChuyenBay: 0, idLichBay: 0, chuyenBayInfo: {} };
  
  // // Debug route params sau khi destructure
  // console.log("📋 After destructure - idTuyenBay:", idTuyenBay, "idLichBay:", idLichBay, "idChuyenBay:", idChuyenBay);
  
  // Validate idTuyenBay
  if (!idTuyenBay || idTuyenBay <= 0) {
    console.error("❌ Invalid idTuyenBay:", idTuyenBay);
    Alert.alert("Lỗi", "Không tìm thấy thông tin tuyến bay", [
      { text: "OK", onPress: () => navigation.goBack() }
    ]);
    return null;
  }
  
  // Validate idLichBay
  if (!idLichBay || idLichBay <= 0) {
    // console.error("❌ Invalid idLichBay:", idLichBay);
    Alert.alert("Lỗi", "Không tìm thấy thông tin lịch bay", [
      { text: "OK", onPress: () => navigation.goBack() }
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
          idLichBay: Number(idLichBay), // sửa ở đây
        };
        
        const response = await ReleaseSeat(request);
        
        if (response.statusCode === 200) {
          // Cập nhật local state
          setSelectedSeats(prev => {
            const newSet = new Set(prev);
            newSet.delete(ghe.soGhe);
            return newSet;
          });
          setSelectedGheIds(prev => {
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
          setSelectedSeats(prev => {
            const newSet = new Set([...prev, ghe.soGhe]);
            
            // Bắt đầu countdown nếu đây là ghế đầu tiên được chọn
            if (prev.size === 0) {
              startCountdown();
            }
            
            return newSet;
          });
          setSelectedGheIds(prev => new Set([...prev, ghe.id]));
        } else if (response.statusCode === 409) {
          // Ghế đã bị user khác chọn
          Alert.alert("Thông báo", response.message || "Ghế này đã được người khác chọn");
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
    setCountdown(300); // 300 giây = 5 phút
    setShowCountdown(true);
    
    // Clear timer cũ nếu có
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
    }
    
    // Tạo timer mới
    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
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
          // console.log('✅ Đã lấy userId:', userInfo.data.idTaiKhoan);
        }
      } catch (error) {
        // console.error('❌ Lỗi khi lấy userId:', error);
      }
    };
    
    fetchCurrentUserId();
  }, []);

  // Kết nối SignalR và lắng nghe real-time updates
  useEffect(() => {
    // ❌ Nếu chưa có userId, không setup SignalR
    if (!currentUserId) {
      // console.log('⏳ Đang chờ userId...');
      return;
    }
    
    // console.log('🚀 Setup SignalR với userId:', currentUserId);
    
    const setupSignalR = async () => {
      try {
        // Kết nối đến SignalR hub
        await signalRService.connect('https://audrina-subultimate-ghostily.ngrok-free.dev/hubs/notify');
        
        // Tham gia group cho chuyến bay này (theo idLichBay)
        const groupName = `Flight_${idLichBay}`;
        await signalRService.joinGroup(groupName);
        // console.log('✅ Joined group:', groupName);
        
        // Lắng nghe updates từ server
        signalRService.onReceiveGheNgoiUpdate((data) => {
          // console.log('📡 Received SignalR update:', data);
          
          // ✅ QUAN TRỌNG: Chỉ hiển thị ghế của người khác chọn (không phải của mình)
          const updateUserId = data.userId || data.UserId;
          if (updateUserId === currentUserId) {
            // Đây là ghế của chính mình → BỎ QUA (không thêm vào lockedByOthers)
            // console.log('ℹ️ Ghế của chính mình, bỏ qua');
            return;
          }
          
          // Cập nhật trạng thái ghế khi nhận được update
          const seatIds = data.seats || data.Seats;
          const status = data.idTrangThai || data.IdTrangThai;
          
          if (seatIds && Array.isArray(seatIds)) {
            if (status === 2) {
              // Ghế được lock bởi user khác
              // console.log('🟢 Ghế bị khóa bởi người khác:', seatIds);
              setLockedByOthers(prev => new Set([...prev, ...seatIds]));
            } else if (status === 1) {
              // Ghế được release → Xóa khỏi locked
              // console.log('🔓 Ghế được giải phóng:', seatIds);
              setLockedByOthers(prev => {
                const newSet = new Set(prev);
                seatIds.forEach((id: number) => newSet.delete(id));
                return newSet;
              });
            }
          }
        });
        
      } catch (error) {
        // console.error('❌ SignalR setup failed:', error);
      }
    };

    setupSignalR();

    // Cleanup khi component unmount hoặc dependencies thay đổi
    return () => {
      // console.log('🧹 Cleanup SignalR');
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
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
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
          .filter(g => selectedGheIds.has(g.id))
          .map(g => ({ id: g.id, soGhe: g.soGhe, gia: g.gia || 0 }));

        navigation.navigate('ThanhToanFlight', {
          idChuyenBay: Number(idChuyenBay || idTuyenBay),
          idTuyenBay: Number(idTuyenBay),
          idLichBay: Number(idLichBay || 0),
          maSanBayDi: chuyenBayInfo?.maSanBayDi || chuyenBayInfo?.sanBayDi || '',
          maSanBayDen: chuyenBayInfo?.maSanBayDen || chuyenBayInfo?.sanBayDen || '',
          thoiGianDi: chuyenBayInfo?.thoiGianDi || '',
          thoiGianDen: chuyenBayInfo?.thoiGianDen || '',
          selectedSeats: selectedSeatsArray,
        });
      } else {
        // Hiển thị modal cảnh báo
        setModalMessage(res.message || "Bạn cần cập nhật thông tin trước khi tiếp tục");
        setShowModal(true);
      }
    } catch (error: any) {
      // console.error("❌ Error calling middlewareCCCD:", error);
      
      // Kiểm tra nếu error có response data (403, 401, etc.)
      if (error?.response?.data) {
        const errorData = error.response.data;
        const errorMessage = errorData.message || errorData.Message || "Bạn cần cập nhật thông tin trước khi tiếp tục";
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
        
        console.log("🚀 Fetching seats with idLichBay:", numericIdLichBay, "idTuyenBay:", numericIdTuyenBay);
        const response = await LayDanhSachGheNgoi(numericIdLichBay, numericIdTuyenBay);
        
        if (response.statusCode === 200) {
          const data: any = response.data || {};
          // Hỗ trợ cả lowercase (loaiVe1/3/4) và uppercase (LoaiVe1/3/4)
          const loai1 = data.LoaiVe1 ?? data.loaiVe1 ?? [];
          const loai3 = data.LoaiVe3 ?? data.loaiVe3 ?? [];
          const loai4 = data.LoaiVe4 ?? data.loaiVe4 ?? [];

          if (Array.isArray(loai1) || Array.isArray(loai3) || Array.isArray(loai4)) {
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
          const errorMsg = response.message || "Có lỗi xảy ra khi tải danh sách ghế";
          // console.error("❌ API Error:", errorMsg, response);
          setError(errorMsg);
        }
      } catch (err: any) {
        // console.error("❌ Error fetching seats:", err);
        const errorMsg = err?.message || err?.response?.data?.message || "Không thể kết nối đến server";
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    fetchDanhSachGhe();
  }, [idLichBay, idTuyenBay]);


  // Phân loại ghế theo yêu cầu API
  const ghePhoThong = gheLoaiVe1; // LoaiVe1
  const gheHangDacBiet = gheLoaiVe4; // LoaiVe4
  const gheThuongGia = gheLoaiVe3; // LoaiVe3

  // Hàm render ghế đơn lẻ
  const renderSeat = (item: GheNgoiModel) => {
    const isSelected = selectedSeats.has(item.soGhe);
    const isLockedByOthers = lockedByOthers.has(item.id);
    const isBooked = item.idTrangThai === 2; // Ghế đã được đặt rồi
    
    // Xác định màu sắc theo trạng thái
    const seatStyle = [
      styles.seat,
      isBooked && styles.bookedSeat, // Xám nhạt - đã đặt
      isLockedByOthers && styles.lockedByOthersSeat, // Xanh lục - người khác đang chọn
      isSelected && styles.selectedSeat, // Cam - đã chọn
      !isBooked && !isLockedByOthers && !isSelected && styles.availableSeat, // Xanh dương - chưa chọn
    ];

    return (
      <TouchableOpacity
        key={item.id}
        style={seatStyle}
        disabled={isBooked || isLockedByOthers || settingSeat}
        onPress={() => handleSeatSelection(item)}
      >
        <Text style={styles.seatText}>{item.soGhe}</Text>
        {settingSeat && isSelected && (
          <ActivityIndicator size="small" color="#fff" style={styles.seatLoading} />
        )}
      </TouchableOpacity>
    );
  };

  // Helper function để tìm ghế theo cột
  const findSeatByColumn = (seats: GheNgoiModel[], column: string) => {
    return seats.find(seat => seat.soGhe.endsWith(column));
  };

  // Hàm render layout Business Class (2-2: A,B,C,D)
  const renderBusinessClass = (seats: GheNgoiModel[]) => {
    // Nhóm ghế theo hàng
    const rows: { [key: string]: GheNgoiModel[] } = {};
    seats.forEach(seat => {
      const rowNumber = seat.soGhe.replace(/[A-D]/g, '');
      if (!rows[rowNumber]) {
        rows[rowNumber] = [];
      }
      rows[rowNumber].push(seat);
    });

    return (
      <View style={styles.seatMap}>
        {Object.keys(rows).sort((a, b) => parseInt(a) - parseInt(b)).map(rowNumber => {
          const rowSeats = rows[rowNumber];
          return (
            <View key={rowNumber} style={styles.seatRow}>
              {/* Cột A, B */}
              <View style={styles.seatGroup}>
                {findSeatByColumn(rowSeats, 'A') && renderSeat(findSeatByColumn(rowSeats, 'A')!)}
                {findSeatByColumn(rowSeats, 'B') && renderSeat(findSeatByColumn(rowSeats, 'B')!)}
              </View>
              
              {/* Aisle */}
              <View style={styles.aisle} />
              
              {/* Cột C, D */}
              <View style={styles.seatGroup}>
                {findSeatByColumn(rowSeats, 'C') && renderSeat(findSeatByColumn(rowSeats, 'C')!)}
                {findSeatByColumn(rowSeats, 'D') && renderSeat(findSeatByColumn(rowSeats, 'D')!)}
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  // Hàm render layout Economy Class (2-2: A,B,C,D)
  const renderEconomyClass = (seats: GheNgoiModel[]) => {
    // Nhóm ghế theo hàng
    const rows: { [key: string]: GheNgoiModel[] } = {};
    seats.forEach(seat => {
      const rowNumber = seat.soGhe.replace(/[A-D]/g, '');
      if (!rows[rowNumber]) {
        rows[rowNumber] = [];
      }
      rows[rowNumber].push(seat);
    });

    return (
      <View style={styles.seatMap}>
        {Object.keys(rows).sort((a, b) => parseInt(a) - parseInt(b)).map(rowNumber => {
          const rowSeats = rows[rowNumber];
          return (
            <View key={rowNumber} style={styles.seatRow}>
              {/* Cột A, B */}
              <View style={styles.seatGroup}>
                {findSeatByColumn(rowSeats, 'A') && renderSeat(findSeatByColumn(rowSeats, 'A')!)}
                {findSeatByColumn(rowSeats, 'B') && renderSeat(findSeatByColumn(rowSeats, 'B')!)}
              </View>
              
              {/* Aisle */}
              <View style={styles.aisle} />
              
              {/* Cột C, D */}
              <View style={styles.seatGroup}>
                {findSeatByColumn(rowSeats, 'C') && renderSeat(findSeatByColumn(rowSeats, 'C')!)}
                {findSeatByColumn(rowSeats, 'D') && renderSeat(findSeatByColumn(rowSeats, 'D')!)}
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
                if (!idLichBay || idLichBay <= 0 || !idTuyenBay || idTuyenBay <= 0) {
                  setError("Thông tin tuyến bay không hợp lệ");
                  return;
                }
                
                const numericIdLichBay = Number(idLichBay);
                const numericIdTuyenBay = Number(idTuyenBay);
                // console.log("🚀 Retry fetching seats with idLichBay:", numericIdLichBay, "idTuyenBay:", numericIdTuyenBay);
                const response = await LayDanhSachGheNgoi(numericIdLichBay, numericIdTuyenBay);
                if (response.statusCode === 200) {
                  const data: any = response.data || {};
                  const loai1 = data.LoaiVe1 ?? data.loaiVe1 ?? [];
                  const loai3 = data.LoaiVe3 ?? data.loaiVe3 ?? [];
                  const loai4 = data.LoaiVe4 ?? data.loaiVe4 ?? [];
                  if (Array.isArray(loai1) || Array.isArray(loai3) || Array.isArray(loai4)) {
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
                  }
                } else {
                  setError(response.message || "Có lỗi xảy ra khi tải danh sách ghế");
                }
              } catch (err: any) {
                setError('Không thể kết nối đến server');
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
        </TouchableOpacity>
        <Text style={styles.headerText}>Chọn ghế ngồi</Text>
        <View style={{ width: 80 }} />
      </View>

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendColor, { backgroundColor: "#D1D5DB" }]}
            />
            <Text style={styles.legendLabel}>Đã đặt</Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendColor, { backgroundColor: "#10B981" }]}
            />
            <Text style={styles.legendLabel}>Người khác chọn</Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendColor, { backgroundColor: "#FF9800" }]}
            />
            <Text style={styles.legendLabel}>Bạn đã chọn</Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendColor, { backgroundColor: "#4A90E2" }]}
            />
            <Text style={styles.legendLabel}>Còn trống</Text>
          </View>
        </View>


      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Hạng Phổ Thông (LoaiVe1) */}
        {ghePhoThong.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Hạng Phổ Thông</Text>
            {renderEconomyClass(ghePhoThong)}
          </View>
        )}

        {/* Hạng Thương Gia (LoaiVe3) */}
        {gheThuongGia.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Hạng Thương Gia</Text>
            {renderBusinessClass(gheThuongGia)}
          </View>
        )}

        {/* Hạng Đặc Biệt (LoaiVe4) */}
        {gheHangDacBiet.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Hạng Đặc Biệt</Text>
            {renderEconomyClass(gheHangDacBiet)}
          </View>
        )}

        {/* Hiển thị ghế đã chọn và countdown */}
        {selectedSeats.size > 0 && (
          <View style={styles.selectedSeatsInfo}>
            <View style={styles.selectedSeatsRow}>
              <View style={styles.selectedSeatsColumn}>
                <Text style={styles.selectedSeatsTitle}>Ghế đã chọn:</Text>
                <Text style={styles.selectedSeatsList}>
                  {Array.from(selectedSeats).join(', ')}
                </Text>
              </View>
              
              {/* Countdown component */}
              <View style={styles.countdownContainer}>
                <Text style={styles.countdownLabel}>Thời gian giữ ghế:</Text>
                <View style={styles.countdownBox}>
                  <Text style={styles.countdownText}>
                    {showCountdown ? formatTime(countdown) : "05:00"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Nút xác nhận */}
        <View style={styles.buttonWrapper}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.confirmButton, selectedSeats.size === 0 && styles.confirmButtonDisabled]}
            disabled={selectedSeats.size === 0}
            onPress={handleConfirmSeats}
          >
            <Text style={[styles.confirmText, selectedSeats.size === 0 && styles.confirmTextDisabled]}>
              {selectedSeats.size > 0 ? `Xác nhận ${selectedSeats.size} ghế` : "Chọn ghế để tiếp tục"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal cảnh báo */}
      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={handleModalCancel}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Thông báo</Text>
            <Text style={styles.modalMessage}>{modalMessage}</Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.modalConfirm}
                onPress={handleModalConfirm}
              >
                <Text style={styles.modalConfirmText}>Cập nhật ngay</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.modalCancel}
                onPress={handleModalCancel}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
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
    paddingVertical: 15,
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 15,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 5,
  },
  legendLabel: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "500",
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
    marginBottom: 15,
    color: "#1e293b",
  },
  seatMap: {
    alignItems: "center",
  },
  seatRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  seatGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  aisle: {
    width: 15,
    height: 50,
    marginHorizontal: 4,
  },
  seat: {
    width: 50,
    height: 50,
    margin: 2,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  seatText: {
    fontWeight: "600",
    fontSize: 12,
    color: "#fff",
  },
  bookedSeat: {
    backgroundColor: "#D1D5DB", // Xám nhạt - đã đặt
  },
  lockedByOthersSeat: {
    backgroundColor: "#10B981", // Xanh lục - người khác đang chọn
  },
  availableSeat: {
    backgroundColor: "#4A90E2", // Xanh dương - chưa chọn
  },
  selectedSeat: {
    backgroundColor: "#FF9800", // Cam - đã chọn
  },
  seatLoading: {
    position: "absolute",
    top: 2,
    right: 2,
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
  confirmButtonDisabled: {
    backgroundColor: "#9CA3AF",
    borderColor: "#D1D5DB",
  },
   confirmTextDisabled: {
     color: "#F3F4F6",
   },
   selectedSeatsInfo: {
     backgroundColor: "#fff",
     marginHorizontal: 20,
     marginBottom: 15,
     padding: 15,
     borderRadius: 10,
     shadowColor: "#000",
     shadowOpacity: 0.1,
     shadowOffset: { width: 0, height: 2 },
     shadowRadius: 4,
     elevation: 2,
   },
   selectedSeatsRow: {
     flexDirection: "row",
     justifyContent: "space-between",
     alignItems: "flex-start",
   },
   selectedSeatsColumn: {
     flex: 1,
   },
   selectedSeatsTitle: {
     fontSize: 14,
     fontWeight: "600",
     color: "#1e293b",
     marginBottom: 5,
   },
   selectedSeatsList: {
     fontSize: 16,
     color: "#2563eb",
     fontWeight: "500",
   },
   countdownContainer: {
     alignItems: "center",
     marginLeft: 15,
   },
   countdownLabel: {
     fontSize: 12,
     fontWeight: "500",
     color: "#64748b",
     marginBottom: 5,
   },
   countdownBox: {
     backgroundColor: "#FF6B6B",
     paddingHorizontal: 12,
     paddingVertical: 6,
     borderRadius: 8,
     minWidth: 70,
     alignItems: "center",
   },
   countdownText: {
     fontSize: 16,
     fontWeight: "700",
     color: "#fff",
     fontFamily: "monospace",
   },
   centerContent: {
     justifyContent: "center",
     alignItems: "center",
   },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  errorText: {
    fontSize: 16,
    color: "#E53E3E",
    textAlign: "center",
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  retryButton: {
    backgroundColor: "#4A90E2",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  backButton: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
    textAlign: "center",
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 15,
    color: "#555",
    textAlign: "center",
    marginBottom: 25,
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-evenly",
  },
  modalConfirm: {
    backgroundColor: "#4A90E2",
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  modalConfirmText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  modalCancel: {
    backgroundColor: "#e0e0e0",
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  modalCancelText: {
    color: "#333",
    fontWeight: "600",
    fontSize: 15,
  },
});

