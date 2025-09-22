import React from "react";
import { SafeAreaView, StatusBar } from "react-native";
import RootNavigator from "./navigation/RootNavigator";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";
import HomeScreen from "./Screen/HomeScreen";
import ProfileScreen from "./Screen/ProfileScreen";

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" backgroundColor="#FDFDFD" />
      <RootNavigator />
      {/* <ProfileScreen></ProfileScreen> */}
      <Toast config={toastConfig} />
    </SafeAreaView>
  );
}
