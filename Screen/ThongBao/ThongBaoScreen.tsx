import React from "react";
import ThongBaoChiTietScreen from "./ChiTietThongBaoScreen";
import ThongBaoScreen from "./ThongBao";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  QuenMatKhauStackParamList,
  ThongBaoStackParamList,
} from "../../Types/NavigationTypes";
const Stack = createNativeStackNavigator<ThongBaoStackParamList>();
const QuenMatKhauScreen = () => {
  return (
    <Stack.Navigator initialRouteName="thongBao">
      <Stack.Screen
        name="thongBao"
        component={ThongBaoScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="chiTietThongBao"
        component={ThongBaoChiTietScreen}
        options={{ title: "" }}
      />
    </Stack.Navigator>
  );
};
export default QuenMatKhauScreen;
