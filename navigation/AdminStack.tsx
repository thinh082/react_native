import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AdminScreen from "../Screen/Admin/AdminScreen";
import QRScannerScreen from "../Screen/Admin/QRScannerScreen";
import QuanLyPhieuGiamGiaScreen from "../Screen/Admin/QuanLyPhieuGiamGiaScreen";
import { AdminStackParamList } from "../Types/NavigationTypes";
import QuanLyDoanhThuScreen from "../Screen/Admin/QuanLyDoanhThu";
import QuanLyChuyenBayScreen from "../Screen/Admin/QuanLyChuyenBayScreen";


const Stack = createNativeStackNavigator<AdminStackParamList>();

export function AdminStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminHome" component={AdminScreen} />
      <Stack.Screen name="QuanLyPhieuGiamGia" component={QuanLyPhieuGiamGiaScreen} />
      <Stack.Screen name="QRScanner" component={QRScannerScreen} />
      <Stack.Screen name="QuanLyDoanhThu" component={QuanLyDoanhThuScreen} />
      <Stack.Screen name="QuanLyChuyenBay" component={QuanLyChuyenBayScreen} />

    </Stack.Navigator>
  );
}


