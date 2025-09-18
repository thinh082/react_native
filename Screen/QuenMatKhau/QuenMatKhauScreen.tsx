import React from "react";
import QuenMatKhau1 from "./QuenMatKhau1";
import QuenMatKhau2 from "./QuenMatKhau2";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
export type QuenMatKhauStackParamList = {
  QuenMatKhau1: undefined;
  QuenMatKhau2: { email: string };
};
const Stack = createNativeStackNavigator<QuenMatKhauStackParamList>();
const QuenMatKhauScreen = () => {
  return (
    <Stack.Navigator
      initialRouteName="QuenMatKhau1"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="QuenMatKhau1" component={QuenMatKhau1} />
      <Stack.Screen name="QuenMatKhau2" component={QuenMatKhau2} />
    </Stack.Navigator>
  );
};
export default QuenMatKhauScreen;
