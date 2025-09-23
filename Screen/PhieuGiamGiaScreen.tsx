import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
import {
  ApplyVoucherHandle,
  formatGiaTriGiam,
  LayToanBoPhieuGiamGiaHandle,
  PhieuGiamGiaModel,
  TimPhieuGiamGiahandle,
} from "../services/phieugiamgia";
import { ShowToast } from "../utils/ToastMessage";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

const PhieuGiamGiaScreen: React.FC = () => {
  const [vouchers, setVouchers] = useState<PhieuGiamGiaModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [key, setKey] = useState("");
  const seacrhTimeout = useRef<NodeJS.Timeout | null>(null);
  let idTaiKhoan = 11;
  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchData = async () => {
        try {
          setLoading(true);
          const res = await LayToanBoPhieuGiamGiaHandle(idTaiKhoan);
          if (isActive) {
            setVouchers(res.data);
          }
        } catch (error) {
          console.log(error);
        } finally {
          if (isActive) setLoading(false);
        }
      };

      fetchData();

      return () => {
        isActive = false;
      };
    }, [idTaiKhoan])
  );

  const handleSeacrh = (text: string) => {
    setKey(text);
    if (seacrhTimeout.current) {
      clearTimeout(seacrhTimeout.current);
    }
    seacrhTimeout.current = setTimeout(async () => {
      if (text.trim() === "") {
        const res = await LayToanBoPhieuGiamGiaHandle(idTaiKhoan);
        setVouchers(res.data);
        return;
      }
      try {
        setLoading(true);
        const res = await TimPhieuGiamGiahandle(text);
        setVouchers(res.data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }, 500);
  };
  const ApplyVoucher = async (id: number) => {
    try {
      const data = await ApplyVoucherHandle(idTaiKhoan, id);

      if (data.statusCode === 200) {
        ShowToast(data.statusCode, data.message);

        const res = await LayToanBoPhieuGiamGiaHandle(idTaiKhoan);
        setVouchers(res.data); // cập nhật lại UI
      }
    } catch (error: any) {
      ShowToast(222, error.message);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <Text style={styles.header}>Voucher</Text>

      {/* Promo Code Input */}
      <View style={styles.promoRow}>
        <TextInput
          style={styles.promoInput}
          placeholder="Bạn có mã giảm giá? hãy nhập vào đây"
          placeholderTextColor="#999"
          value={key}
          onChangeText={handleSeacrh}
        />
        <TouchableOpacity style={styles.promoBtn}>
          <Text style={styles.promoBtnText}>Apply</Text>
        </TouchableOpacity>
      </View>

      {/* My Voucher Section */}
      <Text style={styles.sectionTitle}>Các voucher đang có</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#5DB4FF" />
      ) : (
        <FlatList
          data={vouchers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <VoucherItem
              id={item.id}
              code={item.maGiamGia}
              title={item.noiDung ?? item.maGiamGia}
              date={item.ngayKetThuc}
              min={formatGiaTriGiam(item.giaTriGiam)}
              active={item.active}
              onApply={ApplyVoucher}
            />
          )}
          ListEmptyComponent={<Text>Không có voucher nào</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

const VoucherItem = ({
  id,
  title,
  date,
  min,
  code,
  active,
  onApply,
}: {
  id: number;
  title: string;
  date: string;
  min: string;
  code: string;
  active?: boolean;
  onApply: (id: number) => void;
}) => (
  <View style={styles.card}>
    {/* Mã giảm giá */}
    <Text style={styles.codeText}>Mã: {code}</Text>
    <Text style={styles.cardTitle}>{title}</Text>

    <View style={styles.cardInfo}>
      <View>
        <Text style={styles.infoLabel}>Hạn sử dụng</Text>
        <Text style={styles.infoValue}>{date}</Text>
      </View>
      <View>
        <Text style={styles.infoLabel}>Giảm giá</Text>
        <Text style={styles.infoValue}>{min}</Text>
      </View>
    </View>
    <TouchableOpacity
      style={[
        styles.applyBtn,
        active ? styles.applyActive : styles.applyDisabled,
      ]}
      onPress={() => onApply(id)}
      disabled={!active}
    >
      <Text
        style={[
          styles.applyText,
          active ? { color: "#5DB4FF" } : { color: "#aaa" },
        ]}
      >
        Apply
      </Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  header: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
    textAlign: "center",
  },

  promoRow: { flexDirection: "row", marginBottom: 20 },
  promoInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    marginRight: 8,
  },
  promoBtn: {
    backgroundColor: "#5DB4FF",
    borderRadius: 8,
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  promoBtnText: { color: "#fff", fontWeight: "600" },

  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },

  card: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: { fontSize: 13, fontWeight: "600", marginBottom: 12 },
  cardInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  codeText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#5DB4FF",
    marginBottom: 8,
  },
  infoLabel: { color: "#999", fontSize: 13 },
  infoValue: { fontWeight: "500", marginTop: 2 },
  applyBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: "center",
  },
  applyActive: { borderColor: "#5DB4FF" },
  applyDisabled: { borderColor: "#ccc" },
  applyText: { fontWeight: "600" },
});
export default PhieuGiamGiaScreen;
