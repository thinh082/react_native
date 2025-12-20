import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from "react-native";

import {
  getDoanhThuTheoNgay,
  getDoanhThuTheoThang,
  getDoanhThuTheoNam,
  DoanhThuResponse,
} from "../../services/quanly/doanhthu";

type Mode = "day" | "month" | "year";

// Format auto
const today = new Date();
const formatDate = (d: Date) =>
  `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${d.getFullYear()}`;
const formatMonth = (d: Date) =>
  `${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;

const formatCurrency = (num: number) =>
  `${num.toLocaleString("vi-VN")} VNĐ`;

export default function DoanhThuScreen() {
  const [mode, setMode] = useState<Mode>("day");
  const [query, setQuery] = useState(formatDate(today));
  const [loading, setLoading] = useState(false);
  const [payload, setPayload] = useState<DoanhThuResponse | null>(null);
  const [error, setError] = useState("");

  // Placeholder cho từng loại
  const placeholder = useMemo(() => {
    switch (mode) {
      case "day":
        return "DD-MM-YYYY (Ví dụ: 15-01-2025)";
      case "month":
        return "MM-YYYY (Ví dụ: 01-2025)";
      case "year":
      default:
        return "YYYY (Ví dụ: 2025)";
    }
  }, [mode]);

  // Khi chuyển tab → reset giá trị input
  const defaultQueryForMode = (m: Mode) => {
    if (m === "day") return formatDate(today);
    if (m === "month") return formatMonth(today);
    return `${today.getFullYear()}`;
  };

  // Call API
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      let res: DoanhThuResponse;

      if (mode === "day") res = await getDoanhThuTheoNgay(query);
      else if (mode === "month") res = await getDoanhThuTheoThang(query);
      else res = await getDoanhThuTheoNam(query);

      setPayload(res);
    } catch (e) {
      setError("Không thể tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  }, [mode, query]);

  useEffect(() => {
    fetchData();
  }, [mode]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={fetchData} />
      }
    >
      <Text style={styles.title}>Quản lý Doanh thu</Text>
      <Text style={styles.subtitle}>
        Theo dõi doanh thu theo ngày, tháng, năm.
      </Text>

      {/* Tabs */}
      <View style={styles.tabWrapper}>
        {[
          { key: "day", label: "Theo ngày" },
          { key: "month", label: "Theo tháng" },
          { key: "year", label: "Theo năm" },
        ].map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tabButton, mode === t.key && styles.tabActive]}
            onPress={() => {
              setMode(t.key as Mode);
              setQuery(defaultQueryForMode(t.key as Mode));
            }}
          >
            <Text
              style={[styles.tabText, mode === t.key && styles.tabTextActive]}
            >
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Input */}
      <View style={styles.card}>
        <Text style={styles.label}>Nhập mốc thời gian</Text>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          value={query}
          onChangeText={setQuery}
        />

        <TouchableOpacity style={styles.button} onPress={fetchData}>
          <Text style={styles.buttonText}>Tải dữ liệu</Text>
        </TouchableOpacity>
      </View>

      {/* Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Tổng doanh thu</Text>
        <Text style={styles.summaryValue}>
          {formatCurrency(payload?.doanhThu ?? 0)}
        </Text>
        {payload?.message && (
          <Text style={styles.summaryHint}>{payload.message}</Text>
        )}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading && (
        <ActivityIndicator size="large" color="#1d4ed8" style={{ marginTop: 20 }} />
      )}
    </ScrollView>
  );
}

/* ===================== STYLES ===================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    color: "#0f172a",
    fontWeight: "700",
    marginBottom: 6,
  },
  subtitle: {
    color: "#475569",
    fontSize: 14,
    marginBottom: 20,
  },

  tabWrapper: {
    flexDirection: "row",
    backgroundColor: "#E2E8F0",
    padding: 4,
    borderRadius: 14,
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    color: "#475569",
    fontSize: 14,
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#2563EB",
    fontWeight: "700",
  },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    fontWeight: "600",
    color: "#475569",
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    marginBottom: 12,
    color: "#0f172a",
  },
  button: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    shadowColor: "#2563EB",
    shadowOpacity: 0.16,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 2,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },

  summaryCard: {
    backgroundColor: "#1D4ED8",
    padding: 20,
    borderRadius: 16,
    marginTop: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 3,
  },
  summaryLabel: {
    color: "#bfdbfe",
    marginBottom: 6,
    fontSize: 14,
  },
  summaryValue: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
  },
  summaryHint: {
    marginTop: 6,
    color: "#c7d2fe",
    fontSize: 13,
  },

  error: {
    marginTop: 12,
    color: "#dc2626",
  },
});
