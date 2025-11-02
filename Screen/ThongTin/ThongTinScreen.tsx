import React from "react";
import ThongTinCaNhan from "./ThongTinCaNhan";
import CapNhatThongTin from "./CapNhatThongTin";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ProfileStackParamList } from "../../Types/NavigationTypes";
import DichVuScreen from "./DichVuScreen";
import ChiTietDichVuScreen from "./ChiTietDichVuScreen";
import ThongTinThanhToanScreen from "./ThongTinThanhToanScreen";
import CCCDCard from "./UI_CCCD";
import PassportCard from "./UI_Passport";
import CapNhatThongTinMenu from "./CapNhatThongTinMenu";
const Stack = createNativeStackNavigator<ProfileStackParamList>();
const ThongTinScreen = () => {
  return (
    <Stack.Navigator initialRouteName="ThongTinCaNhan">
      <Stack.Screen
        name="ThongTinCaNhan"
        component={ThongTinCaNhan}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CapNhatThongTin"
        component={CapNhatThongTin}
        options={{ title: "" }}
      />
      <Stack.Screen
        name="CapNhatThongTinMenu"
        component={CapNhatThongTinMenu}
        options={{ title: "Cập nhật thông tin" }}
      />
      <Stack.Screen
        name="DichVu"
        component={DichVuScreen}
        options={{ title: "" }}
      />
      <Stack.Screen
        name="ChiTietDichVu"
        component={ChiTietDichVuScreen}
        options={{ title: "Chi tiết dịch vụ" }}
      />
      <Stack.Screen
        name="ThanhToan"
        component={ThongTinThanhToanScreen}
        options={{ title: "" }}
      />
      <Stack.Screen
      name="UI_Card"
      component={CCCDCard}
      options={{title:""}}
      />
      <Stack.Screen
        name="UI_Passport"
        component={PassportCard}
        options={{ title: "" }}
      />
    </Stack.Navigator>
  );
};
export default ThongTinScreen;
