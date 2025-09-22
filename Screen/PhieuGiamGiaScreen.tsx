import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native";

const PhieuGiamGiaScreen: React.FC = () => {
  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <Text style={styles.header}>Voucher</Text>

      {/* Promo Code Input */}
      <View style={styles.promoRow}>
        <TextInput
          style={styles.promoInput}
          placeholder="Have a promo code? Enter here"
          placeholderTextColor="#999"
        />
        <TouchableOpacity style={styles.promoBtn}>
          <Text style={styles.promoBtnText}>Apply</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs 
      <View style={styles.tabRow}>
        <TouchableOpacity style={[styles.tabBtn, styles.tabActive]}>
          <Text style={[styles.tabText, { color: "#fff" }]}>
            Shopping Voucher
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tabBtn, { backgroundColor: "#eee" }]}>
          <Text style={styles.tabText}>Delivery Voucher</Text>
        </TouchableOpacity>
      </View>
*/}
      {/* My Voucher Section */}
      <Text style={styles.sectionTitle}>Các voucher đang có</Text>

      <VoucherItem
        title="Khuyến mãi giảm giá cho tài khoản mới"
        date="20/09/2025"
        min="10%"
        active
      />
      <VoucherItem
        title="Khách sạn giá rẻ cặp đôi"
        date="20/09/2025"
        min="80.000 VNĐ"
      />
      <VoucherItem
        title="Khuyến mãi chào xuân giảm 10%"
        date="01/01/2026"
        min="20%"
      />
    </ScrollView>
  );
};

const VoucherItem = ({
  title,
  date,
  min,
  active,
}: {
  title: string;
  date: string;
  min: string;
  active?: boolean;
}) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{title}</Text>
    <View style={styles.cardInfo}>
      <View>
        <Text style={styles.infoLabel}>Valid Until</Text>
        <Text style={styles.infoValue}>{date}</Text>
      </View>
      <View>
        <Text style={styles.infoLabel}>Min Transaction</Text>
        <Text style={styles.infoValue}>{min}</Text>
      </View>
    </View>
    <TouchableOpacity
      style={[
        styles.applyBtn,
        active ? styles.applyActive : styles.applyDisabled,
      ]}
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

  tabRow: { flexDirection: "row", marginBottom: 20 },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: "center",
    marginHorizontal: 4,
  },
  tabActive: { backgroundColor: "#5DB4FF" },
  tabText: { fontWeight: "600", color: "#333" },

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
  cardTitle: { fontSize: 15, fontWeight: "600", marginBottom: 12 },
  cardInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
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
