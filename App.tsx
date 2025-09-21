import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { AuthStack } from "./navigation/XacThucStack";
import { RootStackParamList } from "./Types/NavigationTypes";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";

const Stack = createStackNavigator<RootStackParamList>();
export default function App() {
  return (
    <>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Auth" component={AuthStack}></Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
      <Toast config={toastConfig} />
    </>
  );
}
