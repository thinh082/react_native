import React from "react";
import { StatusBar } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import RootNavigator from "./navigation/RootNavigator";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";
import MyFlightScreen from "./Screen/Test";
import TicketFlightScreen from "./Screen/Test2";
import SeatSelectionScreen from "./Screen/Test3";

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        {/* <StatusBar barStyle="dark-content" backgroundColor="#FDFDFD" />
        <RootNavigator />
        <Toast config={toastConfig} /> */}
        <SeatSelectionScreen></SeatSelectionScreen>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
