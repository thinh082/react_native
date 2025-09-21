import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import RegisterScreen from "./Screen/RegisterScreen";
import QuenMatKhauScreen from "./Screen/QuenMatKhau/QuenMatKhauScreen";
import Toast from "react-native-toast-message";
import { toastConfig } from "./Component/ToastConfig";

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="QuenMatKhau"
          component={QuenMatKhauScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
      <Toast config={toastConfig} />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
