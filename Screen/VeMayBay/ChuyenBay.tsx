import React from "react";
import ChuyenBayScreen from "./ChuyenBayScreen";
import TicketFlightScreen from "./DanhSachChuyenBay";
import SeatSelectionScreen from "./GheNgoi";
import ThanhToanScreen from "./ThanhToanScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  FlightStackParamList,
  HotelStackParamList,
} from "../../Types/NavigationTypes";
import DanhSachChuyenBayScreen from "./DanhSachChuyenBayScreen";

const Stack = createNativeStackNavigator<FlightStackParamList>();
const ChuyenBayStack = () => {
  return (
    <Stack.Navigator initialRouteName="Test">
      <Stack.Screen
        name="Test"
        component={ChuyenBayScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Test2"
        component={DanhSachChuyenBayScreen}
        options={{ title: "" }}
      />
      <Stack.Screen
        name="GheNgoi"
        options={{ title: "" }}
        component={SeatSelectionScreen}
      />
      <Stack.Screen
        name="ThanhToanFlight"
        options={{ title: "Thanh toán" }}
        component={ThanhToanScreen}
      />
    </Stack.Navigator>
  );
};
export default ChuyenBayStack;
