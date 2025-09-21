import React from "react";
import QuenMatKhau1 from "./QuenMatKhau1";
import QuenMatKhau2 from "./QuenMatKhau2";
import QuenMatKhau3 from "./QuenMatKhau3";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../Types/NavigationTypes";
const Stack = createNativeStackNavigator<RootStackParamList>();
const QuenMatKhauScreen = () => {
  return (
    <Stack.Navigator initialRouteName="QuenMatKhau1">
      <Stack.Screen
        name="QuenMatKhau1"
        component={QuenMatKhau1}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="QuenMatKhau2"
        component={QuenMatKhau2}
        options={{ title: "" }}
      />
      <Stack.Screen
        name="QuenMatKhau3"
        component={QuenMatKhau3}
        options={{ title: "" }}
      />
    </Stack.Navigator>
  );
};
export default QuenMatKhauScreen;
