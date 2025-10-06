import React from "react";
import HotelListScreen from "./Hotel";
import DetailHotelScreen from "./DetailHotelScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { HotelStackParamList } from "../../Types/NavigationTypes";
import ThanhToanScreen from "./ThanhToanScreen";
const Stack = createNativeStackNavigator<HotelStackParamList>();
const HotelScreen = () => {
  return (
    <Stack.Navigator initialRouteName="hotel">
      <Stack.Screen
        name="hotel"
        component={HotelListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="detail_hotel"
        component={DetailHotelScreen}
        options={{ title: "" }}
      />
      <Stack.Screen
        name="thanhToan"
        options={{ title: "" }}
        component={ThanhToanScreen}
      />
    </Stack.Navigator>
  );
};
export default HotelScreen;
