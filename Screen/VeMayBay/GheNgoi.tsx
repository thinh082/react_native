import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { FlightStackParamList } from "../../Types/NavigationTypes";
import { LayDanhSachGheNgoi, GheNgoiModel, SetGheNgoi, SetGheNgoiRequest, DanhSachGheNgoiGroupedResponse } from "../../services/chuyenbay";
import { signalRService } from "../../services/signalr";

type Props = NativeStackScreenProps<FlightStackParamList, "GheNgoi">;

export default function SeatSelectionScreen({ route, navigation }: Props) {
  const { idTuyenBay, idChuyenBay, idLichBay, chuyenBayInfo } = route.params || { idTuyenBay: 0, idChuyenBay: 0, idLichBay: 0, chuyenBayInfo: {} };
  
  // Debug navigation params
  // console.log("📋 GheNgoi route params:", route.params);
  // console.log("🛣️ idTuyenBay received:", idTuyenBay, "type:", typeof idTuyenBay);
  // console.log("✈️ chuyenBayInfo:", chuyenBayInfo);
  
  // Validate idTuyenBay
  if (!idTuyenBay || idTuyenBay <= 0) {
    // console.error("❌ Invalid idTuyenBay:", idTuyenBay);
    Alert.alert("Lỗi", "Không tìm thấy thông tin tuyến bay", [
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
  const [reservedSeats, setReservedSeats] = useState<Set<number>>(new Set());
  
  // Mock user ID - trong thực tế sẽ lấy từ auth context
  const currentUserId = 1;

  // Hàm xử lý chọn/bỏ chọn ghế
  const handleSeatSelection = (ghe: GheNgoiModel) => {
    const isSelected = selectedSeats.has(ghe.soGhe);
    
    if (isSelected) {
      // Bỏ chọn ghế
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
    } else {
      // Chọn ghế
      setSelectedSeats(prev => new Set([...prev, ghe.soGhe]));
      setSelectedGheIds(prev => new Set([...prev, ghe.id]));
    }
  };

  // Hàm xử lý đặt ghế (gọi API cho tất cả ghế đã chọn)
  const handleConfirmSeats = async () => {
    if (selectedSeats.size === 0) {
      Alert.alert("Thông báo", "Vui lòng chọn ít nhất 1 ghế");
      return;
    }

    try {
      setSettingSeat(true);
      
      // TODO: Comment tạm thời - SetGheNgoi sẽ được gọi ở ThanhToanScreen
      // const promises = Array.from(selectedGheIds).map(gheId => {
      //   const request: SetGheNgoiRequest = {
      //     idGheNgoi: gheId,
      //     idChuyenBay: Number(idChuyenBay || idTuyenBay),
      //     idUser: currentUserId
      //   };
      //   return SetGheNgoi(request);
      // });

      // const responses = await Promise.all(promises);
      // const successCount = responses.filter(r => r.message && r.message.includes("Giữ ghế tạm thời")).length;
      
      // Tạm thời bỏ qua việc gọi API SetGheNgoi, chuyển thẳng sang ThanhToanScreen
      // if (successCount > 0) {
        // Thêm tất cả ghế vào danh sách reserved
        setReservedSeats(prev => new Set([...prev, ...selectedGheIds]));

        // Điều hướng sang màn hình Thanh toán với params cần thiết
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
      // } else {
      //   Alert.alert("Lỗi", "Không thể đặt ghế. Vui lòng thử lại.");
      // }
    } catch (err: any) {
      console.error("❌ Error setting seats:", err);
      Alert.alert("Lỗi", "Không thể đặt ghế. Vui lòng thử lại.");
    } finally {
      setSettingSeat(false);
    }
  };

  // Lấy danh sách ghế từ API
  useEffect(() => {
    const fetchDanhSachGhe = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Ensure idChuyenBay is a number (dùng idChuyenBay đúng theo BE)
        const numericIdChuyenBay = Number(idChuyenBay || idTuyenBay);
        // console.log("🔢 Using idChuyenBay to fetch seats:", numericIdChuyenBay);
        
        const response = await LayDanhSachGheNgoi(numericIdChuyenBay);
        // console.log("✅ API Response:", response);
        
        if (response.statusCode === 200) {
          // console.log("🔍 Full response data:", JSON.stringify(response.data, null, 2));
          
          // Kiểm tra structure mới (grouped) - Backend trả về loaiVe1, loaiVe3, loaiVe4 (chữ thường)
          if (response.data && typeof response.data === 'object' && ('loaiVe1' in response.data || 'LoaiVe1' in response.data)) {
            const loai1 = response.data.loaiVe1 || response.data.LoaiVe1 || [];
            const loai3 = response.data.loaiVe3 || response.data.LoaiVe3 || [];
            const loai4 = response.data.loaiVe4 || response.data.LoaiVe4 || [];
            setGheLoaiVe1(loai1);
            setGheLoaiVe3(loai3);
            setGheLoaiVe4(loai4);
            setDanhSachGhe([...(loai1 as GheNgoiModel[]), ...(loai3 as GheNgoiModel[]), ...(loai4 as GheNgoiModel[])]);
            // console.log("📊 Seats grouped:", { loai1: loai1.length, loai3: loai3.length, loai4: loai4.length });
          } 
          // Fallback cho structure cũ (array)
          else if (Array.isArray(response.data)) {
            // console.log("📊 Using old structure (array)");
            setDanhSachGhe(response.data);
            // Phân loại theo idLoaiVe
            const loai1 = response.data.filter(g => g.idLoaiVe === 1);
            const loai3 = response.data.filter(g => g.idLoaiVe === 3);
            const loai4 = response.data.filter(g => g.idLoaiVe === 4);
            setGheLoaiVe1(loai1);
            setGheLoaiVe3(loai3);
            setGheLoaiVe4(loai4);
            // console.log("📊 Seats filtered:", { loai1: loai1.length, loai3: loai3.length, loai4: loai4.length });
          } else {
            // console.log("❌ Unknown response structure:", response.data);
            setError("Cấu trúc dữ liệu không hợp lệ");
          }
        } else {
          setError(response.message || "Có lỗi xảy ra khi tải danh sách ghế");
        }
      } catch (err: any) {
        // console.error("❌ Error fetching seats:", err);
        // console.error("❌ Error details:", {
        //   message: err?.message,
        //   status: err?.response?.status,
        //   data: err?.response?.data
        // });
        setError("Không thể kết nối đến server");
      } finally {
        setLoading(false);
      }
    };

    fetchDanhSachGhe();
  }, [idTuyenBay]);

  // Kết nối SignalR và lắng nghe updates
  useEffect(() => {
    const setupSignalR = async () => {
      try {
        // Kết nối đến SignalR hub
        await signalRService.connect('https://audrina-subultimate-ghostily.ngrok-free.dev/hubs/notify');
        
        // Tham gia group cho chuyến bay này
        const groupName = `ChuyenBay_${idTuyenBay}`;
        await signalRService.joinGroup(groupName);
        
        // Lắng nghe updates từ server
        signalRService.onReceiveGheNgoiUpdate((data) => {
          // console.log('📡 Received SignalR update:', data);
          
          // Cập nhật trạng thái ghế khi nhận được update
          if (data.IdGhe && data.TrangThai === 'Reserved') {
            setReservedSeats(prev => new Set([...prev, data.IdGhe]));
          }
        });
        
      } catch (error) {
        console.error('❌ SignalR setup failed:', error);
      }
    };

    setupSignalR();

    // Cleanup khi component unmount
    return () => {
      const groupName = `ChuyenBay_${idTuyenBay}`;
      signalRService.leaveGroup(groupName);
      signalRService.offReceiveGheNgoiUpdate();
      signalRService.disconnect();
    };
  }, [idTuyenBay]);

  // Phân loại ghế theo yêu cầu API
  const ghePhoThong = gheLoaiVe1; // LoaiVe1
  const gheHangDacBiet = gheLoaiVe4; // LoaiVe4
  const gheThuongGia = gheLoaiVe3; // LoaiVe3

  // Hàm render ghế đơn lẻ
  const renderSeat = (item: GheNgoiModel) => {
    const isSelected = selectedSeats.has(item.soGhe);
    const isBooked = item.idTrangThai === 2; // Giả sử 2 là trạng thái đã đặt
    const isReserved = reservedSeats.has(item.id); // Kiểm tra trong danh sách reserved
    const seatStyle = [
      styles.seat,
      isBooked && styles.bookedSeat,
      isReserved && styles.reservedSeat,
      !isBooked && !isReserved && isSelected && styles.selectedSeat,
      !isBooked && !isReserved && !isSelected && styles.availableSeat,
    ];

    return (
      <TouchableOpacity
        key={item.id}
        style={seatStyle}
        disabled={isBooked || isReserved || settingSeat}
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
            // Gọi lại API
            const fetchDanhSachGhe = async () => {
              try {
                const numericIdTuyenBay = Number(idTuyenBay);
                const response = await LayDanhSachGheNgoi(numericIdTuyenBay);
                if (response.statusCode === 200) {
                  // Sử dụng cùng logic parse như trên
                  if (response.data && typeof response.data === 'object' && ('loaiVe1' in response.data || 'LoaiVe1' in response.data)) {
                    const loai1 = response.data.loaiVe1 || response.data.LoaiVe1 || [];
                    const loai3 = response.data.loaiVe3 || response.data.LoaiVe3 || [];
                    const loai4 = response.data.loaiVe4 || response.data.LoaiVe4 || [];
                    setGheLoaiVe1(loai1);
                    setGheLoaiVe3(loai3);
                    setGheLoaiVe4(loai4);
                    setDanhSachGhe([...(loai1 as GheNgoiModel[]), ...(loai3 as GheNgoiModel[]), ...(loai4 as GheNgoiModel[])]);
                  } else if (Array.isArray(response.data)) {
                    setDanhSachGhe(response.data);
                    const loai1 = response.data.filter(g => g.idLoaiVe === 1);
                    const loai3 = response.data.filter(g => g.idLoaiVe === 3);
                    const loai4 = response.data.filter(g => g.idLoaiVe === 4);
                    setGheLoaiVe1(loai1);
                    setGheLoaiVe3(loai3);
                    setGheLoaiVe4(loai4);
                  }
                } else {
                  setError(response.message || "Có lỗi xảy ra khi tải danh sách ghế");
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
              style={[styles.legendColor, { backgroundColor: "#F59E0B" }]}
            />
            <Text style={styles.legendLabel}>Đang giữ</Text>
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
            <Text style={styles.legendLabel}>Đã chọn</Text>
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

        {/* Hiển thị ghế đã chọn */}
        {selectedSeats.size > 0 && (
          <View style={styles.selectedSeatsInfo}>
            <Text style={styles.selectedSeatsTitle}>Ghế đã chọn:</Text>
            <Text style={styles.selectedSeatsList}>
              {Array.from(selectedSeats).join(', ')}
            </Text>
          </View>
        )}

        {/* Nút xác nhận */}
        <View style={styles.buttonWrapper}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.confirmButton, selectedSeats.size === 0 && styles.confirmButtonDisabled]}
            disabled={selectedSeats.size === 0 || settingSeat}
            onPress={handleConfirmSeats}
          >
            <Text style={[styles.confirmText, selectedSeats.size === 0 && styles.confirmTextDisabled]}>
              {settingSeat ? "Đang xử lý..." : selectedSeats.size > 0 ? `Xác nhận ${selectedSeats.size} ghế` : "Chọn ghế để tiếp tục"}
            </Text>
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
    backgroundColor: "#D1D5DB",
  },
  reservedSeat: {
    backgroundColor: "#F59E0B",
  },
  availableSeat: {
    backgroundColor: "#4A90E2",
  },
  selectedSeat: {
    backgroundColor: "#FF9800",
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
});
