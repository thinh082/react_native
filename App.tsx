import React from "react";
import { SafeAreaView, StatusBar } from "react-native";
import RootNavigator from "./navigation/RootNavigator";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";
import { SafeAreaProvider } from "react-native-safe-area-context";
import DetailHotelScreen from "./Screen/DetailHotelScreen";
import ThongBaoChiTietScreen from "./Screen/ThongBao/ChiTietThongBaoScreen";

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <StatusBar barStyle="dark-content" backgroundColor="#FDFDFD" />
        <RootNavigator />
        {/* <ThongBaoChiTietScreen></ThongBaoChiTietScreen> */}
        <Toast config={toastConfig} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
