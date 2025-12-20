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
  Alert,
  Image 
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import { 
  GetDanhSachNguoiDung, 
  GetChiTietNguoiDung, 
  CapNhatNguoiDung, 
  XoaNguoiDung,
  LocNguoiDungModel,
  CapNhatNguoiDungRequest,
  NguoiDungItem,
  ChiTietNguoiDungResponse,
  ApiResponse 
} from "../../services/quanly/quanlynguoidung";
import { ShowToast } from "../../utils/ToastMessage";
import QuocTichData from "../../data/QuocTich.json";
import GioiTinhData from "../../data/GioiTinh.json";
import TinhData from "../../data/Tinh.json";
import QuanData from "../../data/Quan.json";
import PhuongData from "../../data/Phuong.json";

interface QuocTichItem {
  id: string;
  ten: string;
}

interface GioiTinhItem {
  id: string;
  ten: string;
}

interface TinhItem {
  id: string;
  ten: string;
}

interface QuanItem {
  id: string;
  ten: string;
  idTinh: string;
}

interface PhuongItem {
  id: string;
  ten: string;
  idQuan: string;
}

// Loại tài khoản: 1 = User, 2 = Staff, 3 = Admin (không hiển thị)
const loaiTaiKhoanList = [
  { id: 1, ten: "Người dùng" },
  { id: 2, ten: "Nhân viên" },
];

const defaultForm: CapNhatNguoiDungRequest = {
  idTaiKhoan: 0,
  email: null,
  soDienThoai: null,
  loaiTaiKhoanId: null,
  tenKhachHang: null,
  diaChi: null,
  gioiTinh: null,
  idPhuong: null,
  idQuan: null,
  idTinh: null,
  idQuocTich: null,
};

const QuanLyNguoiDungScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<NguoiDungItem[]>([]);
  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState<CapNhatNguoiDungRequest>(defaultForm);
  const [saving, setSaving] = useState(false);
  
  // Filter states
  const [filterVisible, setFilterVisible] = useState(false);
  const [filter, setFilter] = useState<LocNguoiDungModel>({
    email: null,
    soDienThoai: null,
    tenKhachHang: null,
    loaiTaiKhoanId: null,
    idQuocTich: null,
  });

  // Chi tiết người dùng
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailData, setDetailData] = useState<ChiTietNguoiDungResponse | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Load data from JSON
  const quocTichList: QuocTichItem[] = QuocTichData as QuocTichItem[];
  const gioiTinhList: GioiTinhItem[] = GioiTinhData as GioiTinhItem[];
  const tinhList: TinhItem[] = TinhData as TinhItem[];
  const quanList: QuanItem[] = QuanData as QuanItem[];
  const phuongList: PhuongItem[] = PhuongData as PhuongItem[];

  // Filter quan/phuong theo tinh/quan đã chọn
  const filteredQuanList = form.idTinh 
    ? quanList.filter(q => q.idTinh === String(form.idTinh))
    : [];
  const filteredPhuongList = form.idQuan
    ? phuongList.filter(p => p.idQuan === String(form.idQuan))
    : [];

  const loadData = useCallback(async (filterData?: LocNguoiDungModel | null) => {
    try {
      setLoading(true);
      const res = await GetDanhSachNguoiDung(filterData);
      
      if (res.statusCode === 200 && res.data) {
        const list = Array.isArray(res.data) ? res.data : [];
        setData(list);
      } else {
        ShowToast(res.statusCode || 400, res.message || "Không thể tải danh sách người dùng");
        setData([]);
      }
    } catch (e: any) {
      console.error("❌ Lỗi loadData:", e);
      console.error("❌ Error details:", e.response?.data || e.message || e);
      const errorMessage = e.response?.data?.message || e.message || "Lỗi kết nối server";
      ShowToast(500, errorMessage);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(filter);
  }, []);

  const applyFilter = () => {
    const filterToSend: LocNguoiDungModel = {};
    if (filter.email) filterToSend.email = filter.email;
    if (filter.soDienThoai) filterToSend.soDienThoai = filter.soDienThoai;
    if (filter.tenKhachHang) filterToSend.tenKhachHang = filter.tenKhachHang;
    if (filter.loaiTaiKhoanId) filterToSend.loaiTaiKhoanId = filter.loaiTaiKhoanId;
    if (filter.idQuocTich) filterToSend.idQuocTich = filter.idQuocTich;
    
    loadData(Object.keys(filterToSend).length > 0 ? filterToSend : null);
    setFilterVisible(false);
  };

  const resetFilter = () => {
    setFilter({
      email: null,
      soDienThoai: null,
      tenKhachHang: null,
      loaiTaiKhoanId: null,
      idQuocTich: null,
    });
    loadData(null);
    setFilterVisible(false);
  };

  const hasActiveFilter = () => {
    return !!(filter.email || filter.soDienThoai || filter.tenKhachHang || filter.loaiTaiKhoanId || filter.idQuocTich);
  };

  const openEdit = async (item: NguoiDungItem) => {
    try {
      const id = item.id;
      if (!id) {
        ShowToast(400, "Không tìm thấy ID người dùng");
        return;
      }
      
      // Lấy chi tiết để có đầy đủ thông tin
      setLoadingDetail(true);
      const res = await GetChiTietNguoiDung(id);
      
      if (res.statusCode === 200 && res.data) {
        const detail = res.data as ChiTietNguoiDungResponse;
        setForm({
          idTaiKhoan: id,
          email: detail.taiKhoan?.email || null,
          soDienThoai: detail.taiKhoan?.soDienThoai || null,
          loaiTaiKhoanId: detail.taiKhoan?.loaiTaiKhoanId || null,
          tenKhachHang: detail.khachHang?.tenKh || null,
          diaChi: detail.khachHang?.diaChi || null,
          gioiTinh: detail.khachHang?.gioiTinh || null,
          idPhuong: detail.khachHang?.idPhuong || null,
          idQuan: detail.khachHang?.idQuan || null,
          idTinh: detail.khachHang?.idTinh || null,
          idQuocTich: detail.khachHang?.idQuocTich || null,
        });
        setVisible(true);
      } else {
        ShowToast(res.statusCode || 400, res.message || "Không thể tải thông tin người dùng");
      }
    } catch (e: any) {
      console.error("❌ Lỗi openEdit:", e);
      console.error("❌ Error details:", e.response?.data || e.message || e);
      const errorMessage = e.response?.data?.message || e.message || "Không thể mở form chỉnh sửa";
      ShowToast(500, errorMessage);
    } finally {
      setLoadingDetail(false);
    }
  };

  const openDetail = async (item: NguoiDungItem) => {
    try {
      const id = item.id;
      if (!id) {
        ShowToast(400, "Không tìm thấy ID người dùng");
        return;
      }
      
      setLoadingDetail(true);
      setDetailVisible(true);
      const res = await GetChiTietNguoiDung(id);
      
      if (res.statusCode === 200 && res.data) {
        setDetailData(res.data as ChiTietNguoiDungResponse);
      } else {
        ShowToast(res.statusCode || 400, res.message || "Không thể tải chi tiết người dùng");
        setDetailVisible(false);
      }
    } catch (e: any) {
      console.error("❌ Lỗi openDetail:", e);
      console.error("❌ Error details:", e.response?.data || e.message || e);
      const errorMessage = e.response?.data?.message || e.message || "Lỗi kết nối server";
      ShowToast(500, errorMessage);
      setDetailVisible(false);
    } finally {
      setLoadingDetail(false);
    }
  };

  const save = async () => {
    if (!form.idTaiKhoan) {
      ShowToast(400, "ID tài khoản không hợp lệ");
      return;
    }

    try {
      setSaving(true);
      const res = await CapNhatNguoiDung(form);
      
      if (res.statusCode === 200) {
        ShowToast(200, res.message || "Cập nhật thành công");
        setVisible(false);
        loadData(filter);
      } else {
        ShowToast(res.statusCode || 400, res.message || "Cập nhật thất bại");
      }
    } catch (e: any) {
      console.error("❌ Lỗi save:", e);
      console.error("❌ Error details:", e.response?.data || e.message || e);
      const errorMessage = e.response?.data?.message || e.message || "Lỗi kết nối server";
      ShowToast(500, errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item: NguoiDungItem) => {
    Alert.alert(
      "Xác nhận xóa",
      `Bạn có chắc chắn muốn xóa người dùng "${item.tenKhachHang || item.email}"?`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await XoaNguoiDung(item.id);
              if (res.statusCode === 200) {
                ShowToast(200, res.message || "Xóa thành công");
                loadData(filter);
              } else {
                ShowToast(res.statusCode || 400, res.message || "Xóa thất bại");
              }
            } catch (e: any) {
              console.error("❌ Lỗi handleDelete:", e);
              console.error("❌ Error details:", e.response?.data || e.message || e);
              const errorMessage = e.response?.data?.message || e.message || "Không thể xóa người dùng";
              ShowToast(500, errorMessage);
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: NguoiDungItem }) => {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            {item.hinhAnh ? (
              <Image source={{ uri: item.hinhAnh }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={24} color="#6b7280" />
              </View>
            )}
            <View style={styles.cardHeaderText}>
              <Text style={styles.title}>{item.tenKhachHang || item.email}</Text>
              <Text style={styles.subtitle}>{item.email}</Text>
            </View>
          </View>
          <View style={styles.badgeContainer}>
            <View style={[
              styles.badge,
              item.loaiTaiKhoanId === 1 ? styles.badgeUser : styles.badgeStaff
            ]}>
              <Text style={styles.badgeText}>
                {item.tenLoaiTaiKhoan || "N/A"}
              </Text>
            </View>
          </View>
        </View>
        
        <View style={styles.cardBody}>
          <View style={styles.cardInfoRow}>
            <View style={styles.cardInfoItem}>
              <Ionicons name="call-outline" size={16} color="#6b7280" />
              <Text style={styles.cardInfoText}>{item.soDienThoai || "N/A"}</Text>
            </View>
            <View style={styles.cardInfoItem}>
              <Ionicons name="flag-outline" size={16} color="#6b7280" />
              <Text style={styles.cardInfoText}>{item.tenQuocTich || "N/A"}</Text>
            </View>
          </View>
          
          <View style={styles.cardInfoRow}>
            <View style={styles.cardInfoItem}>
              <Ionicons name="airplane-outline" size={16} color="#6b7280" />
              <Text style={styles.cardInfoText}>{item.soDatVe} đặt vé</Text>
            </View>
            <View style={styles.cardInfoItem}>
              <Ionicons name="bed-outline" size={16} color="#6b7280" />
              <Text style={styles.cardInfoText}>{item.soDatPhong} đặt phòng</Text>
            </View>
          </View>

          {(item.coCCCD || item.soPassport > 0) && (
            <View style={styles.cardInfoRow}>
              {item.coCCCD && (
                <View style={styles.cardInfoItem}>
                  <Ionicons name="card-outline" size={16} color="#10b981" />
                  <Text style={styles.cardInfoText}>Có CCCD</Text>
                </View>
              )}
              {item.soPassport > 0 && (
                <View style={styles.cardInfoItem}>
                  <Ionicons name="document-text-outline" size={16} color="#10b981" />
                  <Text style={styles.cardInfoText}>{item.soPassport} Passport</Text>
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
            <Ionicons name="people" size={24} color="#3b82f6" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Quản lý người dùng</Text>
            <Text style={styles.headerSubtitle}>{data.length} người dùng</Text>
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
              <Ionicons name="people-outline" size={64} color="#d1d5db" />
              <Text style={styles.emptyText}>Chưa có người dùng</Text>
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
                  <Ionicons name="create" size={24} color="#3b82f6" />
                </View>
                <Text style={styles.modalTitle}>Chỉnh sửa người dùng</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={form.email || ""}
                  onChangeText={(v) => setForm({ ...form, email: v || null })}
                  placeholder="Nhập email"
                  placeholderTextColor="#9ca3af"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Số điện thoại</Text>
                <TextInput
                  style={styles.input}
                  value={form.soDienThoai || ""}
                  onChangeText={(v) => setForm({ ...form, soDienThoai: v || null })}
                  placeholder="Nhập số điện thoại"
                  placeholderTextColor="#9ca3af"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Loại tài khoản</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={form.loaiTaiKhoanId || 0}
                    onValueChange={(value) => setForm({ ...form, loaiTaiKhoanId: value || null })}
                    style={styles.picker}
                  >
                    <Picker.Item label="Chọn loại tài khoản" value={0} />
                    {loaiTaiKhoanList.map((ltk) => (
                      <Picker.Item key={ltk.id} label={ltk.ten} value={ltk.id} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tên khách hàng</Text>
                <TextInput
                  style={styles.input}
                  value={form.tenKhachHang || ""}
                  onChangeText={(v) => setForm({ ...form, tenKhachHang: v || null })}
                  placeholder="Nhập tên khách hàng"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Địa chỉ</Text>
                <TextInput
                  style={styles.input}
                  value={form.diaChi || ""}
                  onChangeText={(v) => setForm({ ...form, diaChi: v || null })}
                  placeholder="Nhập địa chỉ"
                  placeholderTextColor="#9ca3af"
                  multiline
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Giới tính</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={form.gioiTinh || 0}
                    onValueChange={(value) => setForm({ ...form, gioiTinh: value || null })}
                    style={styles.picker}
                  >
                    <Picker.Item label="Chọn giới tính" value={0} />
                    {gioiTinhList.map((gt) => (
                      <Picker.Item key={gt.id} label={gt.ten} value={Number(gt.id)} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tỉnh/Thành phố</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={form.idTinh || 0}
                    onValueChange={(value) => {
                      setForm({ ...form, idTinh: value || null, idQuan: null, idPhuong: null });
                    }}
                    style={styles.picker}
                  >
                    <Picker.Item label="Chọn tỉnh/thành phố" value={0} />
                    {tinhList.map((t) => (
                      <Picker.Item key={t.id} label={t.ten} value={Number(t.id)} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Quận/Huyện</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={form.idQuan || 0}
                    onValueChange={(value) => {
                      setForm({ ...form, idQuan: value || null, idPhuong: null });
                    }}
                    style={styles.picker}
                    enabled={!!form.idTinh}
                  >
                    <Picker.Item label="Chọn quận/huyện" value={0} />
                    {filteredQuanList.map((q) => (
                      <Picker.Item key={q.id} label={q.ten} value={Number(q.id)} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Phường/Xã</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={form.idPhuong || 0}
                    onValueChange={(value) => setForm({ ...form, idPhuong: value || null })}
                    style={styles.picker}
                    enabled={!!form.idQuan}
                  >
                    <Picker.Item label="Chọn phường/xã" value={0} />
                    {filteredPhuongList.map((p) => (
                      <Picker.Item key={p.id} label={p.ten} value={Number(p.id)} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Quốc tịch</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={form.idQuocTich || 0}
                    onValueChange={(value) => setForm({ ...form, idQuocTich: value || null })}
                    style={styles.picker}
                  >
                    <Picker.Item label="Chọn quốc tịch" value={0} />
                    {quocTichList.map((qt) => (
                      <Picker.Item key={qt.id} label={qt.ten} value={Number(qt.id)} />
                    ))}
                  </Picker>
                </View>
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
                <Text style={styles.modalTitle}>Bộ lọc người dùng</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={filter.email || ""}
                  onChangeText={(v) => setFilter({ ...filter, email: v || null })}
                  placeholder="Tìm theo email"
                  placeholderTextColor="#9ca3af"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Số điện thoại</Text>
                <TextInput
                  style={styles.input}
                  value={filter.soDienThoai || ""}
                  onChangeText={(v) => setFilter({ ...filter, soDienThoai: v || null })}
                  placeholder="Tìm theo số điện thoại"
                  placeholderTextColor="#9ca3af"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tên khách hàng</Text>
                <TextInput
                  style={styles.input}
                  value={filter.tenKhachHang || ""}
                  onChangeText={(v) => setFilter({ ...filter, tenKhachHang: v || null })}
                  placeholder="Tìm theo tên"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Loại tài khoản</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={filter.loaiTaiKhoanId || 0}
                    onValueChange={(value) => setFilter({ ...filter, loaiTaiKhoanId: value || null })}
                    style={styles.picker}
                  >
                    <Picker.Item label="Tất cả" value={0} />
                    {loaiTaiKhoanList.map((ltk) => (
                      <Picker.Item key={ltk.id} label={ltk.ten} value={ltk.id} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Quốc tịch</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={filter.idQuocTich || 0}
                    onValueChange={(value) => setFilter({ ...filter, idQuocTich: value || null })}
                    style={styles.picker}
                  >
                    <Picker.Item label="Tất cả" value={0} />
                    {quocTichList.map((qt) => (
                      <Picker.Item key={qt.id} label={qt.ten} value={Number(qt.id)} />
                    ))}
                  </Picker>
                </View>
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
                    <Text style={styles.modalTitle}>Chi tiết người dùng</Text>
                    <TouchableOpacity 
                      onPress={() => setDetailVisible(false)}
                      style={styles.closeButton}
                    >
                      <Ionicons name="close" size={24} color="#6b7280" />
                    </TouchableOpacity>
                  </View>

                  {/* Thông tin tài khoản */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Thông tin tài khoản</Text>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Email:</Text>
                      <Text style={styles.detailValue}>{detailData.taiKhoan?.email || "N/A"}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Số điện thoại:</Text>
                      <Text style={styles.detailValue}>{detailData.taiKhoan?.soDienThoai || "N/A"}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Loại tài khoản:</Text>
                      <Text style={styles.detailValue}>{detailData.taiKhoan?.loaiTaiKhoan?.tenLoai || "N/A"}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Xác thực email:</Text>
                      <Text style={styles.detailValue}>{detailData.taiKhoan?.isEmail ? "Đã xác thực" : "Chưa xác thực"}</Text>
                    </View>
                  </View>

                  {/* Thông tin khách hàng */}
                  {detailData.khachHang && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>Thông tin khách hàng</Text>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Tên:</Text>
                        <Text style={styles.detailValue}>{detailData.khachHang.tenKh || "N/A"}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Địa chỉ:</Text>
                        <Text style={styles.detailValue}>{detailData.khachHang.diaChi || "N/A"}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Giới tính:</Text>
                        <Text style={styles.detailValue}>
                          {detailData.khachHang.gioiTinh 
                            ? gioiTinhList.find(gt => Number(gt.id) === detailData.khachHang?.gioiTinh)?.ten || "N/A"
                            : "N/A"}
                        </Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Địa chỉ đầy đủ:</Text>
                        <Text style={styles.detailValue}>
                          {[
                            detailData.khachHang.phuong?.tenPhuong,
                            detailData.khachHang.quan?.tenQuan,
                            detailData.khachHang.tinh?.tenTinh
                          ].filter(Boolean).join(", ") || "N/A"}
                        </Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Quốc tịch:</Text>
                        <Text style={styles.detailValue}>{detailData.khachHang.quocTich?.quocTich1 || "N/A"}</Text>
                      </View>
                    </View>
                  )}

                  {/* CCCD */}
                  {detailData.khachHangCccd && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>Thông tin CCCD</Text>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Số CCCD:</Text>
                        <Text style={styles.detailValue}>{detailData.khachHangCccd.soCccd || "N/A"}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Tên trên CCCD:</Text>
                        <Text style={styles.detailValue}>{detailData.khachHangCccd.tenTrenCccd || "N/A"}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Ngày cấp:</Text>
                        <Text style={styles.detailValue}>
                          {detailData.khachHangCccd.ngayCap 
                            ? new Date(detailData.khachHangCccd.ngayCap).toLocaleDateString('vi-VN')
                            : "N/A"}
                        </Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Nơi cấp:</Text>
                        <Text style={styles.detailValue}>{detailData.khachHangCccd.noiCap || "N/A"}</Text>
                      </View>
                    </View>
                  )}

                  {/* Passport */}
                  {detailData.khachHangPassports && detailData.khachHangPassports.length > 0 && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>Danh sách Passport ({detailData.khachHangPassports.length})</Text>
                      {detailData.khachHangPassports.map((passport, index) => (
                        <View key={index} style={styles.passportCard}>
                          <View style={styles.passportHeader}>
                            <Text style={styles.passportNumber}>Passport #{index + 1}</Text>
                          </View>
                          <View style={styles.passportBody}>
                            <View style={styles.detailRow}>
                              <Text style={styles.detailLabel}>Số passport:</Text>
                              <Text style={styles.detailValue}>{passport.soPassport}</Text>
                            </View>
                            <View style={styles.detailRow}>
                              <Text style={styles.detailLabel}>Tên trên passport:</Text>
                              <Text style={styles.detailValue}>{passport.tenTrenPassport || "N/A"}</Text>
                            </View>
                            <View style={styles.detailRow}>
                              <Text style={styles.detailLabel}>Ngày cấp:</Text>
                              <Text style={styles.detailValue}>
                                {passport.ngayCap 
                                  ? new Date(passport.ngayCap).toLocaleDateString('vi-VN')
                                  : "N/A"}
                              </Text>
                            </View>
                            <View style={styles.detailRow}>
                              <Text style={styles.detailLabel}>Ngày hết hạn:</Text>
                              <Text style={styles.detailValue}>
                                {passport.ngayHetHan 
                                  ? new Date(passport.ngayHetHan).toLocaleDateString('vi-VN')
                                  : "N/A"}
                              </Text>
                            </View>
                            <View style={styles.detailRow}>
                              <Text style={styles.detailLabel}>Nơi cấp:</Text>
                              <Text style={styles.detailValue}>{passport.noiCap || "N/A"}</Text>
                            </View>
                            <View style={styles.detailRow}>
                              <Text style={styles.detailLabel}>Quốc tịch:</Text>
                              <Text style={styles.detailValue}>{passport.quocTich || "N/A"}</Text>
                            </View>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Lịch sử đặt vé */}
                  {detailData.lichSuDatVe && detailData.lichSuDatVe.length > 0 && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>Lịch sử đặt vé (10 gần nhất)</Text>
                      {detailData.lichSuDatVe.map((ve, index) => (
                        <View key={index} style={styles.historyCard}>
                          <View style={styles.historyHeader}>
                            <Text style={styles.historyTitle}>{ve.tenChuyenBay || "N/A"}</Text>
                            <Text style={styles.historyPrice}>
                              {ve.gia ? `${ve.gia.toLocaleString('vi-VN')} VNĐ` : "N/A"}
                            </Text>
                          </View>
                          <View style={styles.historyBody}>
                            <Text style={styles.historyText}>
                              Ngày đặt: {new Date(ve.ngayDat).toLocaleString('vi-VN')}
                            </Text>
                            <Text style={styles.historyText}>Trạng thái: {ve.trangThai || "N/A"}</Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Lịch sử thanh toán */}
                  {detailData.lichSuThanhToan && detailData.lichSuThanhToan.length > 0 && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>Lịch sử thanh toán (10 gần nhất)</Text>
                      {detailData.lichSuThanhToan.map((tt, index) => (
                        <View key={index} style={styles.historyCard}>
                          <View style={styles.historyHeader}>
                            <Text style={styles.historyTitle}>{tt.maThanhToan || "N/A"}</Text>
                            <Text style={styles.historyPrice}>
                              {tt.soTien ? `${tt.soTien.toLocaleString('vi-VN')} VNĐ` : "N/A"}
                            </Text>
                          </View>
                          <View style={styles.historyBody}>
                            <Text style={styles.historyText}>
                              Ngày thanh toán: {new Date(tt.ngayThanhToan).toLocaleString('vi-VN')}
                            </Text>
                            <Text style={styles.historyText}>Phương thức: {tt.tenPhuongThuc || "N/A"}</Text>
                            <Text style={styles.historyText}>Loại dịch vụ: {tt.loaiDichVu || "N/A"}</Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  <TouchableOpacity style={styles.btnCloseDetail} onPress={() => setDetailVisible(false)}>
                    <Text style={styles.btnCloseDetailText}>Đóng</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons name="alert-circle-outline" size={64} color="#d1d5db" />
                  <Text style={styles.emptyText}>Không tìm thấy thông tin</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 2,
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
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ef4444",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280",
  },
  listContent: {
    padding: 16,
    gap: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    color: "#9ca3af",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
  },
  cardHeaderText: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#6b7280",
  },
  badgeContainer: {
    marginLeft: 8,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeUser: {
    backgroundColor: "#DBEAFE",
  },
  badgeStaff: {
    backgroundColor: "#FEF3C7",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111827",
  },
  cardBody: {
    gap: 12,
  },
  cardInfoRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  cardInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardInfoText: {
    fontSize: 14,
    color: "#6b7280",
  },
  cardActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  btnDetail: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#ECFDF5",
    gap: 6,
  },
  btnDetailText: {
    color: "#10b981",
    fontWeight: "600",
    fontSize: 14,
  },
  btnEdit: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#EFF6FF",
    gap: 6,
  },
  btnEditText: {
    color: "#3b82f6",
    fontWeight: "600",
    fontSize: 14,
  },
  btnDelete: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#FEF2F2",
    gap: 6,
  },
  btnDeleteText: {
    color: "#ef4444",
    fontWeight: "600",
    fontSize: 14,
  },
  modalWrap: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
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
  closeButton: {
    padding: 4,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 8,
    color: "#374151",
    fontWeight: "600",
    fontSize: 14,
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
  },
  btnSaveDisabled: {
    opacity: 0.6,
  },
  btnSaveText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 16,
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
  passportCard: {
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  passportHeader: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  passportNumber: {
    fontSize: 16,
    fontWeight: "700",
    color: "#3b82f6",
  },
  passportBody: {
    gap: 8,
  },
  historyCard: {
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#3b82f6",
    flex: 1,
  },
  historyPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: "#10b981",
  },
  historyBody: {
    gap: 8,
  },
  historyText: {
    fontSize: 14,
    color: "#6b7280",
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

export default QuanLyNguoiDungScreen;

