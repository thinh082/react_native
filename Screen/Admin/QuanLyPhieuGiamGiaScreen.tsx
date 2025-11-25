import React, { useCallback, useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Modal, TextInput, Switch, Platform, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Admin_CapNhatPhieuGiamGia, Admin_GetDanhSachPhieuGiamGia, Admin_ActivePhieuGiamGia, AdminPhieuGiamGiaItem, ThemPhieuGiamGiaModel } from "../../services/phieugiamgia";
import { ShowToast } from "../../utils/ToastMessage";

const defaultForm: ThemPhieuGiamGiaModel = {
  MaGiamGia: "",
  GiaTriGiam: 0,
  NgayKetThuc: "",
  NoiDung: "",
  Active: true,
  IdLoaiGiamGia: 1,
};

const QuanLyPhieuGiamGiaScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AdminPhieuGiamGiaItem[]>([]);
  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState<ThemPhieuGiamGiaModel>(defaultForm);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0,0,0,0);
    return d;
  }, []);

  const parseDateFromForm = () => {
    if (!form.NgayKetThuc) return today;
    const parts = form.NgayKetThuc.split("-");
    if (parts.length === 3) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      if (!isNaN(d.getTime())) return d;
    }
    return today;
  };

  const formatDateOnly = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await Admin_GetDanhSachPhieuGiamGia();
      if (res.statusCode === 200) setData(res.data);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const openAdd = () => {
    setForm(defaultForm);
    setVisible(true);
  };
  const openEdit = (item: AdminPhieuGiamGiaItem) => {
    setForm({
      Id: item.id,
      MaGiamGia: item.maGiamGia,
      GiaTriGiam: Number(item.giaTriGiam),
      NgayKetThuc: item.ngayKetThuc,
      NoiDung: item.noiDung ?? "",
      Active: item.active ?? true,
      IdLoaiGiamGia: 1,
    });
    setVisible(true);
  };

  const save = async () => {
    if (!form.MaGiamGia || !form.NgayKetThuc || !form.GiaTriGiam) {
      ShowToast(400, "Vui lòng nhập đủ thông tin bắt buộc");
      return;
    }
    // Validate ngày kết thúc không nhỏ hơn hôm nay
    const pickedDate = parseDateFromForm();
    if (pickedDate.getTime() < today.getTime()) {
      ShowToast(400, "Ngày kết thúc phải từ hôm nay trở đi");
      return;
    }
    if (form.IdLoaiGiamGia !== 1 && form.IdLoaiGiamGia !== 2) {
      ShowToast(400, "Vui lòng chọn loại giảm giá hợp lệ (Phần trăm/Số tiền)");
      return;
    }
    if (form.IdLoaiGiamGia === 1) {
      if (form.GiaTriGiam <= 0 || form.GiaTriGiam > 95) {
        ShowToast(400, "Giá trị phần trăm phải trong khoảng 1 - 95%");
        return;
      }
    } else if (form.IdLoaiGiamGia === 2) {
      if (form.GiaTriGiam <= 0 || form.GiaTriGiam >= 100000000) {
        ShowToast(400, "Số tiền phải lớn hơn 0 và nhỏ hơn 100.000.000");
        return;
      }
    }
    try {
      const res = await Admin_CapNhatPhieuGiamGia(form);
      ShowToast(res.statusCode, res.message);
      if (res.statusCode === 200) {
        setVisible(false);
        await loadData();
      }
    } catch (e: any) {
      ShowToast(500, "Không thể lưu phiếu giảm giá");
    }
  };

  const toggleActive = async (id: number) => {
    try {
      const res = await Admin_ActivePhieuGiamGia(id);
      ShowToast(res.statusCode, res.message);
      if (res.statusCode === 200) loadData();
    } catch (e: any) {
      ShowToast(500, "Không thể cập nhật trạng thái");
    }
  };

  const renderItem = ({ item }: { item: AdminPhieuGiamGiaItem }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={[styles.cardIconContainer, item.active ? styles.cardIconActive : styles.cardIconInactive]}>
            <Ionicons 
              name="ticket" 
              size={20} 
              color={item.active ? "#2563eb" : "#9ca3af"} 
            />
          </View>
          <View style={styles.cardHeaderText}>
            <Text style={styles.code}>{item.maGiamGia}</Text>
            <Text style={styles.title}>{item.noiDung || item.loaiGiamGia}</Text>
          </View>
        </View>
        <View style={styles.switchContainer}>
          <Switch 
            value={!!item.active} 
            onValueChange={() => toggleActive(item.id)}
            trackColor={{ false: "#d1d5db", true: "#bfdbfe" }}
            thumbColor={item.active ? "#2563eb" : "#f3f4f6"}
          />
        </View>
      </View>
      
      <View style={styles.cardBody}>
        <View style={styles.cardInfoRow}>
          <View style={styles.cardInfoItem}>
            <Ionicons name="pricetag" size={16} color="#6b7280" />
            <Text style={styles.cardInfoText}>
              {Number(item.giaTriGiam) < 100 
                ? `${item.giaTriGiam}%` 
                : `${Number(item.giaTriGiam).toLocaleString("vi-VN")} VNĐ`}
            </Text>
          </View>
          <View style={styles.cardInfoItem}>
            <Ionicons name="calendar" size={16} color="#6b7280" />
            <Text style={styles.cardInfoText}>{item.ngayKetThuc}</Text>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.btnEdit} 
          onPress={() => openEdit(item)}
          activeOpacity={0.7}
        >
          <Ionicons name="create-outline" size={16} color="#2563eb" />
          <Text style={styles.btnEditText}>Chỉnh sửa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerIconContainer}>
            <Ionicons name="ticket" size={24} color="#2563eb" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Quản lý phiếu giảm giá</Text>
            <Text style={styles.headerSubtitle}>{data.length} phiếu giảm giá</Text>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.btnAdd} 
          onPress={openAdd}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.btnAddText}>Thêm mới</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(i) => i.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="ticket-outline" size={64} color="#d1d5db" />
              <Text style={styles.emptyText}>Chưa có phiếu giảm giá</Text>
              <Text style={styles.emptySubtext}>Nhấn "Thêm mới" để tạo phiếu giảm giá đầu tiên</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      )}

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
                    name={form.Id ? "create" : "add-circle"} 
                    size={24} 
                    color="#2563eb" 
                  />
                </View>
                <Text style={styles.modalTitle}>
                  {form.Id ? "Chỉnh sửa phiếu giảm giá" : "Thêm phiếu giảm giá mới"}
                </Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="key" size={14} color="#6b7280" /> Mã giảm giá
                </Text>
                <TextInput
                  style={styles.input}
                  value={form.MaGiamGia}
                  onChangeText={(v) => setForm({ ...form, MaGiamGia: v.trim() })}
                  placeholder="VD: SUMMER50"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="pricetag" size={14} color="#6b7280" /> Giá trị giảm
                </Text>
                <TextInput
                  style={styles.input}
                  value={String(form.GiaTriGiam)}
                  onChangeText={(v) => {
                    const raw = Number(v.replace(/[^0-9]/g, "")) || 0;
                    let adjusted = raw;
                    if (form.IdLoaiGiamGia === 1) {
                      adjusted = Math.min(raw, 95);
                    } else if (form.IdLoaiGiamGia === 2) {
                      adjusted = Math.min(raw, 99999999); // < 100.000.000
                    }
                    setForm({ ...form, GiaTriGiam: adjusted });
                  }}
                  keyboardType={Platform.OS === "ios" ? "number-pad" : "numeric"}
                  placeholder={form.IdLoaiGiamGia === 1 ? "Nhập % (tối đa 95)" : "Nhập số tiền (< 100.000.000)"}
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="options" size={14} color="#6b7280" /> Loại giảm giá
                </Text>
                <View style={styles.chipContainer}>
                  <TouchableOpacity
                    style={[styles.chip, form.IdLoaiGiamGia === 1 ? styles.chipActive : styles.chipInactive]}
                    onPress={() => setForm({ ...form, IdLoaiGiamGia: 1 })}
                    activeOpacity={0.7}
                  >
                    <Ionicons 
                      name="percent" 
                      size={16} 
                      color={form.IdLoaiGiamGia === 1 ? "#2563eb" : "#6b7280"} 
                    />
                    <Text style={form.IdLoaiGiamGia === 1 ? styles.chipTextActive : styles.chipText}>
                      Phần trăm
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.chip, form.IdLoaiGiamGia === 2 ? styles.chipActive : styles.chipInactive]}
                    onPress={() => setForm({ ...form, IdLoaiGiamGia: 2 })}
                    activeOpacity={0.7}
                  >
                    <Ionicons 
                      name="cash" 
                      size={16} 
                      color={form.IdLoaiGiamGia === 2 ? "#2563eb" : "#6b7280"} 
                    />
                    <Text style={form.IdLoaiGiamGia === 2 ? styles.chipTextActive : styles.chipText}>
                      Số tiền
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="calendar" size={14} color="#6b7280" /> Ngày kết thúc
                </Text>
                <TouchableOpacity
                  onPress={() => setShowDatePicker(true)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.input, styles.dateInput]}> 
                    <Text style={form.NgayKetThuc ? styles.dateText : styles.datePlaceholder}>
                      {form.NgayKetThuc || "Chọn ngày kết thúc"}
                    </Text>
                    <Ionicons name="calendar-outline" size={20} color="#6b7280" />
                  </View>
                </TouchableOpacity>
              </View>
            {showDatePicker && (
              <DateTimePicker
                value={parseDateFromForm()}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                minimumDate={today}
                onChange={(event, selectedDate) => {
                  if (Platform.OS !== "ios") setShowDatePicker(false);
                  if (selectedDate) {
                    const dateOnly = formatDateOnly(selectedDate);
                    setForm({ ...form, NgayKetThuc: dateOnly });
                  }
                }}
              />
            )}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  <Ionicons name="document-text" size={14} color="#6b7280" /> Nội dung
                </Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={form.NoiDung}
                  onChangeText={(v) => setForm({ ...form, NoiDung: v })}
                  multiline
                  placeholder="Nhập mô tả phiếu giảm giá..."
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={styles.switchGroup}>
                <View style={styles.switchLabelRow}>
                  <Ionicons name="power" size={16} color="#6b7280" />
                  <Text style={styles.switchLabel}>Kích hoạt phiếu giảm giá</Text>
                </View>
                <Switch 
                  value={!!form.Active} 
                  onValueChange={(v) => setForm({ ...form, Active: v })}
                  trackColor={{ false: "#d1d5db", true: "#bfdbfe" }}
                  thumbColor={form.Active ? "#2563eb" : "#f3f4f6"}
                />
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={styles.btnCancel} 
                  onPress={() => setVisible(false)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.btnCancelText}>Hủy</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.btnSave} 
                  onPress={save}
                  activeOpacity={0.8}
                >
                  <Ionicons name="checkmark" size={18} color="#fff" />
                  <Text style={styles.btnSaveText}>Lưu</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default QuanLyPhieuGiamGiaScreen;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f8fafc" 
  },
  header: {
    backgroundColor: "#fff",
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
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
    shadowColor: "#2563eb",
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
    backgroundColor: "#fff",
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
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  cardIconActive: {
    backgroundColor: "#EFF6FF",
  },
  cardIconInactive: {
    backgroundColor: "#f3f4f6",
  },
  cardHeaderText: {
    flex: 1,
  },
  code: {
    color: "#2563eb",
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 4,
  },
  title: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "600",
  },
  switchContainer: {
    marginLeft: 12,
  },
  cardBody: {
    gap: 12,
  },
  cardInfoRow: {
    flexDirection: "row",
    gap: 16,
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
  btnEdit: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#2563eb",
    backgroundColor: "#EFF6FF",
    gap: 6,
  },
  btnEditText: {
    color: "#2563eb",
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
    backgroundColor: "#fff",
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
    backgroundColor: "#fff",
  },
  dateInput: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateText: {
    color: "#111827",
    fontSize: 16,
  },
  datePlaceholder: {
    color: "#9ca3af",
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  chipContainer: {
    flexDirection: "row",
    gap: 12,
  },
  chip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  chipActive: {
    borderColor: "#2563eb",
    backgroundColor: "#EFF6FF",
  },
  chipInactive: {
    borderColor: "#d1d5db",
    backgroundColor: "#f9fafb",
  },
  chipText: {
    color: "#6b7280",
    fontWeight: "600",
    fontSize: 14,
  },
  chipTextActive: {
    color: "#2563eb",
    fontWeight: "700",
    fontSize: 14,
  },
  switchGroup: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    marginBottom: 8,
  },
  switchLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  switchLabel: {
    color: "#374151",
    fontWeight: "600",
    fontSize: 14,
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
    backgroundColor: "#fff",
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
    backgroundColor: "#2563eb",
    gap: 8,
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  btnSaveText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});


