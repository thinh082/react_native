import React, { useCallback, useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  Modal, 
  TextInput, 
  ScrollView,
  Alert 
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import { 
  GetDanhSachChuyenBay, 
  GetChiTietChuyenBay, 
  LuuChuyenBay, 
  XoaChuyenBay,
  LuuChuyenBayRequest,
  LocChuyenBayModel,
  ChiTietChuyenBayResponse,
  ApiResponse 
} from "../../services/quanly/quanlychuyenbay";
import { ShowToast } from "../../utils/ToastMessage";
import HangBayData from "../../data/HangBay.json";
import SanBayData from "../../data/SanBay.json";

interface ChuyenBayItem {
  id: number;
  idHangBay: number;
  tenHangBay: string;
  maSanBayDi: string;
  tenSanBayDi: string;
  maSanBayDen: string;
  tenSanBayDen: string;
  soLichBay?: number;
  soGheNgoi?: number;
}

const defaultForm: LuuChuyenBayRequest = {
  idChuyenBay: 0,
  idHangBay: 0,
  maSanBayDi: "",
  maSanBayDen: "",
};

interface HangBayItem {
  id: string;
  ten: string;
}

interface SanBayItem {
  Ma: string;
  Ten: string;
}

const QuanLyChuyenBayScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ChuyenBayItem[]>([]);
  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState<LuuChuyenBayRequest>(defaultForm);
  const [saving, setSaving] = useState(false);
  
  // Filter states
  const [filterVisible, setFilterVisible] = useState(false);
  const [filter, setFilter] = useState<LocChuyenBayModel>({
    maSanBayDi: null,
    maSanBayDen: null,
    giaMin: null,
    giaMax: null,
    tenHangBay: null,
  });

  // Chi tiết chuyến bay
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailData, setDetailData] = useState<ChiTietChuyenBayResponse | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Load data from JSON
  const hangBayList: HangBayItem[] = HangBayData as HangBayItem[];
  const sanBayList: SanBayItem[] = SanBayData as SanBayItem[];

  const loadData = useCallback(async (filterData?: LocChuyenBayModel | null) => {
    try {
      setLoading(true);
      const res = await GetDanhSachChuyenBay(filterData);
      
     
      
      if (res.statusCode === 200 && res.data) {
        const list = Array.isArray(res.data) ? res.data : [];
        
        // Kiểm tra xem data có phải là danh sách chuyến bay không
        // Nếu data có field maIata thì đó là danh sách sân bay, không phải chuyến bay
        if (list.length > 0 && list[0].maIata) {
          console.error("📋 Dữ liệu nhận được:", list[0]);
          ShowToast(400, `API trả về sai định dạng: ${res.message || "Nhận được danh sách sân bay thay vì chuyến bay"}`);
          setData([]);
          return;
        }
        
        // Trim các mã sân bay (backend trả về có khoảng trắng)
        const processedList = list.map((item: any) => ({
          ...item,
          maSanBayDi: item.maSanBayDi?.trim() || item.maSanBayDi,
          maSanBayDen: item.maSanBayDen?.trim() || item.maSanBayDen,
        }));
        
        setData(processedList);
        console.log(`✅ Đã tải ${processedList.length} chuyến bay`);
      } else {
        console.error("❌ API trả về lỗi:", res.statusCode, res.message);
        ShowToast(res.statusCode || 400, res.message || "Không thể tải danh sách chuyến bay");
        setData([]);
      }
    } catch (e: any) {
      console.error("❌ Lỗi loadData:", e);
      console.error("❌ Error details:", e.response?.data || e.message);
      ShowToast(500, e.message || "Lỗi kết nối server");
      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(filter);
  }, []);

  const applyFilter = () => {
    // Chỉ gửi các giá trị không null/empty
    const filterToSend: LocChuyenBayModel = {};
    if (filter.maSanBayDi) filterToSend.maSanBayDi = filter.maSanBayDi;
    if (filter.maSanBayDen) filterToSend.maSanBayDen = filter.maSanBayDen;
    if (filter.tenHangBay) filterToSend.tenHangBay = filter.tenHangBay;
    if (filter.giaMin) filterToSend.giaMin = filter.giaMin;
    if (filter.giaMax) filterToSend.giaMax = filter.giaMax;
    
    loadData(Object.keys(filterToSend).length > 0 ? filterToSend : null);
    setFilterVisible(false);
  };

  const resetFilter = () => {
    setFilter({
      maSanBayDi: null,
      maSanBayDen: null,
      giaMin: null,
      giaMax: null,
      tenHangBay: null,
    });
    loadData(null);
    setFilterVisible(false);
  };

  const hasActiveFilter = () => {
    return !!(filter.maSanBayDi || filter.maSanBayDen || filter.tenHangBay || filter.giaMin || filter.giaMax);
  };

  const openAdd = () => {
    setForm(defaultForm);
    setVisible(true);
  };

  const openEdit = async (item: ChuyenBayItem) => {
    try {
      const id = item.id;
      if (!id) {
        ShowToast(400, "Không tìm thấy ID chuyến bay");
        return;
      }
      
      // Trực tiếp sử dụng item data thay vì gọi API (vì đã có đủ thông tin)
      setForm({
        idChuyenBay: id,
        idHangBay: item.idHangBay || 0,
        maSanBayDi: (item.maSanBayDi || "").trim(),
        maSanBayDen: (item.maSanBayDen || "").trim(),
      });
      setVisible(true);
    } catch (e: any) {
      ShowToast(500, "Không thể mở form chỉnh sửa");
    }
  };

  const openDetail = async (item: ChuyenBayItem) => {
    try {
      const id = item.id;
      if (!id) {
        ShowToast(400, "Không tìm thấy ID chuyến bay");
        return;
      }
      
      setLoadingDetail(true);
      setDetailVisible(true);
      const res = await GetChiTietChuyenBay(id);
      
      if (res.statusCode === 200 && res.data) {
        setDetailData(res.data as ChiTietChuyenBayResponse);
      } else {
        console.error("❌ API trả về lỗi:", {
          statusCode: res.statusCode,
          message: res.message,
          data: res.data
        });
        ShowToast(res.statusCode || 400, res.message || "Không thể tải chi tiết chuyến bay");
        setDetailVisible(false);
      }
    } catch (e: any) {
      console.error("❌ Lỗi loadDetail:", e);
      console.error("❌ Error type:", e?.constructor?.name || typeof e);
      console.error("❌ Error message:", e?.message || "Không có thông báo lỗi");
      console.error("❌ Error stack:", e?.stack || "Không có stack trace");
      
      // Log chi tiết nếu là AxiosError
      if (e?.response) {
        console.error("❌ Response status:", e.response.status);
        console.error("❌ Response statusText:", e.response.statusText);
        console.error("❌ Response data:", JSON.stringify(e.response.data, null, 2));
        console.error("❌ Request URL:", e.config?.url || "Không có URL");
        console.error("❌ Request method:", e.config?.method || "Không có method");
        console.error("❌ Request params:", e.config?.params || "Không có params");
      } else if (e?.request) {
        console.error("❌ Request error - không nhận được response");
        console.error("❌ Request config:", e.config || "Không có config");
      }
      
      ShowToast(500, "Không thể tải chi tiết chuyến bay");
      setDetailVisible(false);
    } finally {
      setLoadingDetail(false);
    }
  };

  const save = async () => {
    // Trim và validate dữ liệu
    const maSanBayDi = form.maSanBayDi.trim();
    const maSanBayDen = form.maSanBayDen.trim();
    
    if (!form.idHangBay || !maSanBayDi || !maSanBayDen) {
      ShowToast(400, "Vui lòng nhập đủ thông tin bắt buộc");
      return;
    }

    if (maSanBayDi === maSanBayDen) {
      ShowToast(400, "Sân bay đi và sân bay đến không được trùng nhau");
      return;
    }

    try {
      setSaving(true);
      const dataToSave: LuuChuyenBayRequest = {
        ...form,
        maSanBayDi: maSanBayDi,
        maSanBayDen: maSanBayDen,
      };
      const res = await LuuChuyenBay(dataToSave);
      ShowToast(res.statusCode, res.message);
      if (res.statusCode === 200) {
        setVisible(false);
        // Áp dụng filter hiện tại khi reload
        const filterToSend: LocChuyenBayModel = {};
        if (filter.maSanBayDi) filterToSend.maSanBayDi = filter.maSanBayDi;
        if (filter.maSanBayDen) filterToSend.maSanBayDen = filter.maSanBayDen;
        if (filter.tenHangBay) filterToSend.tenHangBay = filter.tenHangBay;
        if (filter.giaMin) filterToSend.giaMin = filter.giaMin;
        if (filter.giaMax) filterToSend.giaMax = filter.giaMax;
        await loadData(Object.keys(filterToSend).length > 0 ? filterToSend : null);
      }
    } catch (e: any) {
      ShowToast(500, "Không thể lưu chuyến bay");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item: ChuyenBayItem) => {
    const id = item.id;
    if (!id) {
      ShowToast(400, "Không tìm thấy ID chuyến bay");
      return;
    }

    Alert.alert(
      "Xác nhận xóa",
      "Bạn có chắc chắn muốn xóa chuyến bay này?",
      [
        {
          text: "Hủy",
          style: "cancel",
        },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await XoaChuyenBay(id);
              ShowToast(res.statusCode, res.message);
              if (res.statusCode === 200) {
                await loadData(filter);
              }
            } catch (e: any) {
              ShowToast(500, "Không thể xóa chuyến bay");
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: ChuyenBayItem }) => {
    const id = item.id;
    const tenHangBay = item.tenHangBay || `Hãng bay #${item.idHangBay || ""}`;
    const tenSanBayDi = item.tenSanBayDi || "";
    const tenSanBayDen = item.tenSanBayDen || "";
    const maSanBayDi = (item.maSanBayDi || "").trim();
    const maSanBayDen = (item.maSanBayDen || "").trim();

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <View style={styles.cardIconContainer}>
              <Ionicons name="airplane" size={20} color="#3b82f6" />
            </View>
            <View style={styles.cardHeaderText}>
              <Text style={styles.code}>
                {maSanBayDi && maSanBayDen 
                  ? `${maSanBayDi} → ${maSanBayDen}` 
                  : `Chuyến bay #${id || ""}`}
              </Text>
              <Text style={styles.title}>{tenHangBay}</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.cardBody}>
              <View style={styles.cardInfoRow}>
            <View style={styles.cardInfoItem}>
              <Ionicons name="location" size={16} color="#6b7280" />
              <Text style={styles.cardInfoText}>
                {tenSanBayDi || maSanBayDi || "N/A"}
              </Text>
            </View>
            <View style={styles.cardInfoItem}>
              <Ionicons name="arrow-forward" size={16} color="#3b82f6" />
            </View>
            <View style={styles.cardInfoItem}>
              <Ionicons name="location" size={16} color="#6b7280" />
              <Text style={styles.cardInfoText}>
                {tenSanBayDen || maSanBayDen || "N/A"}
              </Text>
            </View>
          </View>
          
          {(item.soLichBay !== undefined || item.soGheNgoi !== undefined) && (
            <View style={styles.cardInfoRow}>
              {item.soLichBay !== undefined && (
                <View style={styles.cardInfoItem}>
                  <Ionicons name="calendar" size={16} color="#6b7280" />
                  <Text style={styles.cardInfoText}>{item.soLichBay} lịch bay</Text>
                </View>
              )}
              {item.soGheNgoi !== undefined && (
                <View style={styles.cardInfoItem}>
                  <Ionicons name="people" size={16} color="#6b7280" />
                  <Text style={styles.cardInfoText}>{item.soGheNgoi} ghế</Text>
                </View>
              )}
            </View>
          )}
          
          <View style={styles.cardActions}>
            <TouchableOpacity 
              style={styles.btnDetail} 
              onPress={() => openDetail(item)}
              activeOpacity={0.7}
            >
              <Ionicons name="eye-outline" size={16} color="#10b981" />
              <Text style={styles.btnDetailText}>Chi tiết</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.btnEdit} 
              onPress={() => openEdit(item)}
              activeOpacity={0.7}
            >
              <Ionicons name="create-outline" size={16} color="#3b82f6" />
              <Text style={styles.btnEditText}>Sửa</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.btnDelete} 
              onPress={() => handleDelete(item)}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={16} color="#ef4444" />
              <Text style={styles.btnDeleteText}>Xóa</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerIconContainer}>
            <Ionicons name="airplane" size={24} color="#3b82f6" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Quản lý chuyến bay</Text>
            <Text style={styles.headerSubtitle}>{data.length} chuyến bay</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={[styles.btnFilter, hasActiveFilter() && styles.btnFilterActive]} 
            onPress={() => setFilterVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="filter" size={18} color={hasActiveFilter() ? "#fff" : "#3b82f6"} />
            {hasActiveFilter() && <View style={styles.filterBadge} />}
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.btnAdd} 
            onPress={openAdd}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.btnAddText}>Thêm mới</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="airplane-outline" size={64} color="#d1d5db" />
              <Text style={styles.emptyText}>Chưa có chuyến bay</Text>
              <Text style={styles.emptySubtext}>Nhấn "Thêm mới" để tạo chuyến bay đầu tiên</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Modal Form */}
      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.modalWrap}>
          <View style={styles.modalCard}>
            <ScrollView 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollContent}
            >
              <View style={styles.modalHeader}>
                <View style={styles.modalHeaderIcon}>
                  <Ionicons 
                    name={form.idChuyenBay ? "create" : "add-circle"} 
                    size={24} 
                    color="#3b82f6" 
                  />
                </View>
                <Text style={styles.modalTitle}>
                  {form.idChuyenBay ? "Chỉnh sửa chuyến bay" : "Thêm chuyến bay mới"}
                </Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="airplane" size={14} color="#6b7280" /> ID Hãng bay
                </Text>
                <TextInput
                  style={styles.input}
                  value={String(form.idHangBay || "")}
                  onChangeText={(v) => {
                    const num = Number(v.replace(/[^0-9]/g, "")) || 0;
                    setForm({ ...form, idHangBay: num });
                  }}
                  placeholder="Nhập ID hãng bay"
                  placeholderTextColor="#9ca3af"
                  keyboardType="number-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="location" size={14} color="#6b7280" /> Mã sân bay đi
                </Text>
                <TextInput
                  style={styles.input}
                  value={form.maSanBayDi}
                  onChangeText={(v) => setForm({ ...form, maSanBayDi: v.trim().toUpperCase() })}
                  placeholder="VD: SGN"
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="characters"
                  maxLength={10}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="location" size={14} color="#6b7280" /> Mã sân bay đến
                </Text>
                <TextInput
                  style={styles.input}
                  value={form.maSanBayDen}
                  onChangeText={(v) => setForm({ ...form, maSanBayDen: v.trim().toUpperCase() })}
                  placeholder="VD: HAN"
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="characters"
                  maxLength={10}
                />
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={styles.btnCancel} 
                  onPress={() => setVisible(false)}
                  activeOpacity={0.7}
                  disabled={saving}
                >
                  <Text style={styles.btnCancelText}>Hủy</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.btnSave, saving && styles.btnSaveDisabled]} 
                  onPress={save}
                  activeOpacity={0.8}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Ionicons name="checkmark" size={18} color="#fff" />
                      <Text style={styles.btnSaveText}>Lưu</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Filter Modal */}
      <Modal visible={filterVisible} animationType="slide" transparent>
        <View style={styles.modalWrap}>
          <View style={styles.modalCard}>
            <ScrollView 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollContent}
            >
              <View style={styles.modalHeader}>
                <View style={styles.modalHeaderIcon}>
                  <Ionicons name="filter" size={24} color="#3b82f6" />
                </View>
                <Text style={styles.modalTitle}>Bộ lọc chuyến bay</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="airplane" size={14} color="#6b7280" /> Sân bay đi
                </Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={filter.maSanBayDi || ""}
                    onValueChange={(value) => setFilter({ ...filter, maSanBayDi: value || null })}
                    style={styles.picker}
                  >
                    <Picker.Item label="Tất cả" value="" />
                    {sanBayList.map((sb) => (
                      <Picker.Item key={sb.Ma} label={`${sb.Ma} - ${sb.Ten}`} value={sb.Ma} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="airplane" size={14} color="#6b7280" /> Sân bay đến
                </Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={filter.maSanBayDen || ""}
                    onValueChange={(value) => setFilter({ ...filter, maSanBayDen: value || null })}
                    style={styles.picker}
                  >
                    <Picker.Item label="Tất cả" value="" />
                    {sanBayList.map((sb) => (
                      <Picker.Item key={sb.Ma} label={`${sb.Ma} - ${sb.Ten}`} value={sb.Ma} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="business" size={14} color="#6b7280" /> Hãng bay
                </Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={filter.tenHangBay || ""}
                    onValueChange={(value) => setFilter({ ...filter, tenHangBay: value || null })}
                    style={styles.picker}
                  >
                    <Picker.Item label="Tất cả" value="" />
                    {hangBayList.map((hb) => (
                      <Picker.Item key={hb.id} label={hb.ten} value={hb.ten} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="cash" size={14} color="#6b7280" /> Giá tối thiểu (VNĐ)
                </Text>
                <TextInput
                  style={styles.input}
                  value={filter.giaMin ? String(filter.giaMin) : ""}
                  onChangeText={(v) => {
                    const num = v.replace(/[^0-9]/g, "");
                    setFilter({ ...filter, giaMin: num ? Number(num) : null });
                  }}
                  placeholder="Nhập giá tối thiểu"
                  placeholderTextColor="#9ca3af"
                  keyboardType="number-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="cash" size={14} color="#6b7280" /> Giá tối đa (VNĐ)
                </Text>
                <TextInput
                  style={styles.input}
                  value={filter.giaMax ? String(filter.giaMax) : ""}
                  onChangeText={(v) => {
                    const num = v.replace(/[^0-9]/g, "");
                    setFilter({ ...filter, giaMax: num ? Number(num) : null });
                  }}
                  placeholder="Nhập giá tối đa"
                  placeholderTextColor="#9ca3af"
                  keyboardType="number-pad"
                />
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={styles.btnReset} 
                  onPress={resetFilter}
                  activeOpacity={0.7}
                >
                  <Ionicons name="refresh" size={18} color="#6b7280" />
                  <Text style={styles.btnResetText}>Đặt lại</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.btnCancel} 
                  onPress={() => setFilterVisible(false)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.btnCancelText}>Hủy</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.btnSave} 
                  onPress={applyFilter}
                  activeOpacity={0.8}
                >
                  <Ionicons name="checkmark" size={18} color="#fff" />
                  <Text style={styles.btnSaveText}>Áp dụng</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Detail Modal */}
      <Modal visible={detailVisible} animationType="slide" transparent>
        <View style={styles.modalWrap}>
          <View style={styles.modalCard}>
            <ScrollView 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollContent}
            >
              {loadingDetail ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#3b82f6" />
                  <Text style={styles.loadingText}>Đang tải chi tiết...</Text>
                </View>
              ) : detailData ? (
                <>
                  <View style={styles.modalHeader}>
                    <View style={styles.modalHeaderIcon}>
                      <Ionicons name="information-circle" size={24} color="#3b82f6" />
                    </View>
                    <Text style={styles.modalTitle}>Chi tiết chuyến bay</Text>
                    <TouchableOpacity 
                      onPress={() => setDetailVisible(false)}
                      style={styles.closeButton}
                    >
                      <Ionicons name="close" size={24} color="#6b7280" />
                    </TouchableOpacity>
                  </View>

                  {/* Thông tin cơ bản */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Thông tin chuyến bay</Text>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Hãng bay:</Text>
                      <Text style={styles.detailValue}>{detailData.hangBay?.tenHang || "N/A"}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Sân bay đi:</Text>
                      <Text style={styles.detailValue}>{detailData.sanBayDi?.ten || detailData.maSanBayDi || "N/A"}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Sân bay đến:</Text>
                      <Text style={styles.detailValue}>{detailData.sanBayDen?.ten || detailData.maSanBayDen || "N/A"}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Số lịch bay:</Text>
                      <Text style={styles.detailValue}>{detailData.soLichBay || 0}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Số ghế ngồi:</Text>
                      <Text style={styles.detailValue}>{detailData.soGheNgoi || 0}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Số đặt vé:</Text>
                      <Text style={styles.detailValue}>{detailData.soDatVe || 0}</Text>
                    </View>
                  </View>

                  {/* Lịch bay hôm nay */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>
                      Lịch bay hôm nay ({detailData.lichBayHomNay?.length || 0})
                    </Text>
                    {detailData.lichBayHomNay && detailData.lichBayHomNay.length > 0 ? (
                      detailData.lichBayHomNay.map((lichBay, index) => {
                        const ngayDi = new Date(lichBay.thoiGianOsanBayDiUtc);
                        const ngayDen = new Date(lichBay.thoiGianOsanBayDenUtc);
                        const formatTime = (date: Date) => {
                          return date.toLocaleString("vi-VN", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          });
                        };
                        
                        return (
                          <View key={lichBay.id || index} style={styles.lichBayCard}>
                            <View style={styles.lichBayHeader}>
                              <Text style={styles.lichBayId}>Lịch bay #{lichBay.id}</Text>
                              {lichBay.gia && (
                                <Text style={styles.lichBayGia}>
                                  {lichBay.gia.toLocaleString("vi-VN")} VNĐ
                                </Text>
                              )}
                            </View>
                            <View style={styles.lichBayBody}>
                              <View style={styles.lichBayRow}>
                                <Ionicons name="time-outline" size={16} color="#6b7280" />
                                <Text style={styles.lichBayText}>
                                  Khởi hành: {formatTime(ngayDi)}
                                </Text>
                              </View>
                              <View style={styles.lichBayRow}>
                                <Ionicons name="time-outline" size={16} color="#6b7280" />
                                <Text style={styles.lichBayText}>
                                  Đến nơi: {formatTime(ngayDen)}
                                </Text>
                              </View>
                              {lichBay.thoiGianBay && (
                                <View style={styles.lichBayRow}>
                                  <Ionicons name="hourglass-outline" size={16} color="#6b7280" />
                                  <Text style={styles.lichBayText}>
                                    Thời gian bay: {lichBay.thoiGianBay} phút
                                  </Text>
                                </View>
                              )}
                            </View>
                          </View>
                        );
                      })
                    ) : (
                      <View style={styles.emptyState}>
                        <Ionicons name="calendar-outline" size={32} color="#d1d5db" />
                        <Text style={styles.emptyStateText}>Không có lịch bay hôm nay</Text>
                      </View>
                    )}
                  </View>

                  {/* Tiện nghi */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>
                      Tiện nghi ({detailData.tienNghi?.length || 0})
                    </Text>
                    {detailData.tienNghi && detailData.tienNghi.length > 0 ? (
                      <View style={styles.tienNghiContainer}>
                        {detailData.tienNghi.map((tn, index) => (
                          <View key={tn.id || index} style={styles.tienNghiTag}>
                            <Ionicons name="star" size={14} color="#f59e0b" />
                            <Text style={styles.tienNghiText}>{tn.tenTienNghi || tn.maTienIch}</Text>
                          </View>
                        ))}
                      </View>
                    ) : (
                      <View style={styles.emptyState}>
                        <Ionicons name="star-outline" size={32} color="#d1d5db" />
                        <Text style={styles.emptyStateText}>Chưa có tiện nghi</Text>
                      </View>
                    )}
                  </View>

                  <TouchableOpacity 
                    style={styles.btnCloseDetail} 
                    onPress={() => setDetailVisible(false)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.btnCloseDetailText}>Đóng</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <View style={styles.loadingContainer}>
                  <Text style={styles.loadingText}>Không có dữ liệu</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default QuanLyChuyenBayScreen;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#ffffff" 
  },
  header: {
    backgroundColor: "#ffffff",
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  headerActions: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  btnFilter: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3b82f6",
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  btnFilterActive: {
    backgroundColor: "#3b82f6",
  },
  filterBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ef4444",
  },
  headerIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#6b7280",
  },
  btnAdd: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3b82f6",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  btnAddText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    color: "#6b7280",
    fontSize: 14,
  },
  listContent: {
    padding: 20,
    paddingBottom: 24,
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
  },
  emptySubtext: {
    fontSize: 14,
    color: "#9ca3af",
    marginTop: 8,
    textAlign: "center",
    paddingHorizontal: 40,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    flex: 1,
  },
  cardIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  cardHeaderText: {
    flex: 1,
  },
  code: {
    color: "#3b82f6",
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 4,
  },
  title: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "600",
  },
  cardBody: {
    gap: 12,
  },
  cardInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  cardInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardInfoText: {
    color: "#6b7280",
    fontSize: 14,
  },
  cardActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  btnEdit: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#3b82f6",
    backgroundColor: "#EFF6FF",
    gap: 6,
    flex: 1,
    justifyContent: "center",
  },
  btnEditText: {
    color: "#3b82f6",
    fontWeight: "600",
    fontSize: 14,
  },
  btnDelete: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ef4444",
    backgroundColor: "#FEF2F2",
    gap: 6,
    flex: 1,
    justifyContent: "center",
  },
  btnDeleteText: {
    color: "#ef4444",
    fontWeight: "600",
    fontSize: 14,
  },
  btnDetail: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#10b981",
    backgroundColor: "#ECFDF5",
    gap: 6,
    flex: 1,
    justifyContent: "center",
  },
  btnDetailText: {
    color: "#10b981",
    fontWeight: "600",
    fontSize: 14,
  },
  modalWrap: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxHeight: "90%",
    backgroundColor: "#ffffff",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  modalScrollContent: {
    padding: 24,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    gap: 12,
  },
  modalHeaderIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 8,
    color: "#374151",
    fontWeight: "600",
    fontSize: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: "#111827",
    backgroundColor: "#ffffff",
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  btnCancel: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
  btnCancelText: {
    color: "#6b7280",
    fontWeight: "700",
    fontSize: 16,
  },
  btnSave: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#3b82f6",
    gap: 8,
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  btnSaveDisabled: {
    opacity: 0.6,
  },
  btnSaveText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 16,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    backgroundColor: "#ffffff",
    overflow: "hidden",
  },
  picker: {
    height: 50,
    color: "#111827",
  },
  btnReset: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#ffffff",
    gap: 6,
  },
  btnResetText: {
    color: "#6b7280",
    fontWeight: "700",
    fontSize: 16,
  },
  closeButton: {
    padding: 4,
  },
  detailSection: {
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  detailSectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6b7280",
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: "#111827",
    flex: 2,
    textAlign: "right",
  },
  lichBayCard: {
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  lichBayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  lichBayId: {
    fontSize: 16,
    fontWeight: "700",
    color: "#3b82f6",
  },
  lichBayGia: {
    fontSize: 16,
    fontWeight: "700",
    color: "#10b981",
  },
  lichBayBody: {
    gap: 8,
  },
  lichBayRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  lichBayText: {
    fontSize: 14,
    color: "#6b7280",
  },
  tienNghiContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tienNghiTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  tienNghiText: {
    fontSize: 14,
    color: "#92400E",
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
  },
  emptyStateText: {
    fontSize: 14,
    color: "#9ca3af",
    marginTop: 12,
  },
  btnCloseDetail: {
    backgroundColor: "#3b82f6",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  btnCloseDetailText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 16,
  },
});

