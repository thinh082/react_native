import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { FontAwesome5 } from "@expo/vector-icons";
import HomeScreen from "../Screen/HomeScreen";
import ThongBaoScreen from "../Screen/ThongBao/ThongBaoScreen";
import ThongTinScreen from "../Screen/ThongTin/ThongTinScreen";
import PhieuGiamGiaScreen from "../Screen/PhieuGiamGiaScreen";
import { MainTabParamList } from "../Types/NavigationTypes";
import DetailHotelScreen from "../Screen/Hotel/DetailHotelScreen";
import HotelScreen from "../Screen/Hotel/HotelScreen";
import ChuyenBayScreen from "../Screen/VeMayBay/ChuyenBayScreen";
import ChuyenBayStack from "../Screen/VeMayBay/ChuyenBay";

const Tab = createBottomTabNavigator<MainTabParamList>();
export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarShowLabel: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "home";

          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "ThongBao") {
            iconName = focused ? "notifications" : "notifications-outline";
          } else if (route.name === "PhieuGiamGia") {
            iconName = focused ? "ticket" : "ticket-outline";
          } else if (route.name === "Profile") {
            iconName = focused ? "person" : "person-outline";
          } else if (route.name === "flight") {
            return <FontAwesome5 name="plane" size={size} color={color} />;
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#5DB4FF",
        tabBarInactiveTintColor: "#CFE6FF",
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="ThongBao" component={ThongBaoScreen} />
      <Tab.Screen name="PhieuGiamGia" component={PhieuGiamGiaScreen} />
      <Tab.Screen name="flight" component={ChuyenBayStack} />
      <Tab.Screen name="Profile" component={ThongTinScreen} />
    </Tab.Navigator>
  );
}
