import React, { useCallback, useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Modal, TextInput, Switch, Platform } from "react-native";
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
      <View style={styles.rowBetween}>
        <Text style={styles.code}>Mã: {item.maGiamGia}</Text>
        <Switch value={!!item.active} onValueChange={() => toggleActive(item.id)} />
      </View>
      <Text style={styles.title}>{item.noiDung || item.loaiGiamGia}</Text>
      <View style={styles.rowBetween}>
        <Text>Giá trị: {Number(item.giaTriGiam) < 100 ? `${item.giaTriGiam}%` : `${Number(item.giaTriGiam).toLocaleString("vi-VN")} VNĐ`}</Text>
        <Text>HSD: {item.ngayKetThuc}</Text>
      </View>
      <TouchableOpacity style={styles.btnOutline} onPress={() => openEdit(item)}>
        <Text style={styles.btnOutlineText}>Sửa</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.header}>Quản lý phiếu giảm giá</Text>
        <TouchableOpacity style={styles.btnPrimary} onPress={openAdd}>
          <Text style={styles.btnPrimaryText}>Thêm</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#4A90E2" />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(i) => i.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={<Text>Chưa có phiếu giảm giá</Text>}
        />
      )}

      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.modalWrap}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{form.Id ? "Sửa phiếu" : "Thêm phiếu"}</Text>

            <Text style={styles.label}>Mã giảm giá</Text>
            <TextInput
              style={styles.input}
              value={form.MaGiamGia}
              onChangeText={(v) => setForm({ ...form, MaGiamGia: v.trim() })}
              placeholder="VD: SUMMER50"
            />

            <Text style={styles.label}>Giá trị giảm</Text>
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
            />

            <Text style={styles.label}>Loại giảm giá</Text>
            <View style={styles.rowBetween}>
              <TouchableOpacity
                style={[styles.chip, form.IdLoaiGiamGia === 1 ? styles.chipActive : styles.chipInactive]}
                onPress={() => setForm({ ...form, IdLoaiGiamGia: 1 })}
              >
                <Text style={form.IdLoaiGiamGia === 1 ? styles.chipTextActive : styles.chipText}>Phần trăm</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.chip, form.IdLoaiGiamGia === 2 ? styles.chipActive : styles.chipInactive]}
                onPress={() => setForm({ ...form, IdLoaiGiamGia: 2 })}
              >
                <Text style={form.IdLoaiGiamGia === 2 ? styles.chipTextActive : styles.chipText}>Số tiền</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Ngày kết thúc (YYYY-MM-DD)</Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.8}
            >
              <View style={[styles.input, { justifyContent: "center" }]}> 
                <Text>{form.NgayKetThuc || "Chọn ngày kết thúc"}</Text>
              </View>
            </TouchableOpacity>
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

            <Text style={styles.label}>Nội dung</Text>
            <TextInput
              style={[styles.input, { height: 80 }]}
              value={form.NoiDung}
              onChangeText={(v) => setForm({ ...form, NoiDung: v })}
              multiline
            />

            <View style={styles.rowBetween}>
              <Text>Kích hoạt</Text>
              <Switch value={!!form.Active} onValueChange={(v) => setForm({ ...form, Active: v })} />
            </View>

            <View style={styles.rowBetween}>
              <TouchableOpacity style={styles.btnOutline} onPress={() => setVisible(false)}>
                <Text style={styles.btnOutlineText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={save}>
                <Text style={styles.btnPrimaryText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default QuanLyPhieuGiamGiaScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  header: { fontSize: 20, fontWeight: "700" },
  btnPrimary: { backgroundColor: "#4A90E2", paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
  btnPrimaryText: { color: "#fff", fontWeight: "700" },
  card: { borderWidth: 1, borderColor: "#eee", borderRadius: 12, padding: 14, marginBottom: 12 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { color: "#2563eb", fontWeight: "700" },
  title: { marginVertical: 6, color: "#111827" },
  btnOutline: { borderWidth: 1, borderColor: "#4A90E2", borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12, alignSelf: "flex-start", marginTop: 10 },
  btnOutlineText: { color: "#4A90E2", fontWeight: "700" },
  modalWrap: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", alignItems: "center", padding: 16 },
  modalCard: { width: "100%", backgroundColor: "#fff", borderRadius: 12, padding: 16 },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  label: { marginTop: 10, marginBottom: 6, color: "#374151", fontWeight: "600" },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 10 },
  chip: { borderWidth: 1, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 },
  chipActive: { borderColor: "#4A90E2", backgroundColor: "#E6F0FE" },
  chipInactive: { borderColor: "#ddd", backgroundColor: "#fff" },
  chipText: { color: "#374151", fontWeight: "600" },
  chipTextActive: { color: "#2563eb", fontWeight: "700" },
});


