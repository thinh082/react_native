import React from "react";
import { SafeAreaView, StatusBar } from "react-native";
import RootNavigator from "./navigation/RootNavigator";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";
import { SafeAreaProvider } from "react-native-safe-area-context";
import DetailHotelScreen from "./Screen/DetailHotelScreen";
import ThongBaoChiTietScreen from "./Screen/ThongBao/ChiTietThongBaoScreen";
import QuenMatKhau2 from "./Screen/QuenMatKhau/QuenMatKhau2";
import QuenMatKhau1 from "./Screen/QuenMatKhau/QuenMatKhau1";

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <StatusBar barStyle="dark-content" backgroundColor="#FDFDFD" />
        <RootNavigator />
        <Toast config={toastConfig} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
