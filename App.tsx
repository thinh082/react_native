import React from "react";
import { StatusBar } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import RootNavigator from "./navigation/RootNavigator";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";
import PassportCard from "./Screen/ThongTin/UI_Passport";

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        {/* <StatusBar barStyle="dark-content" backgroundColor="#FDFDFD" />
        <RootNavigator />
        <Toast config={toastConfig} /> */}
        <PassportCard></PassportCard>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
