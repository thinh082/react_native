import { createStackNavigator } from "@react-navigation/stack";
import { AuthStackParamList } from "../Types/NavigationTypes";
import LoginScreen from "../Screen/LoginScreen";
import RegisterScreen from "../Screen/RegisterScreen";
import QuenMatKhauScreen from "../Screen/QuenMatKhau/QuenMatKhauScreen";
const Stack = createStackNavigator<AuthStackParamList>();
export function AuthStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="DangNhap"
        component={LoginScreen}
        options={{ headerShown: false, title: "" }}
      ></Stack.Screen>
      <Stack.Screen
        name="DangKy"
        component={RegisterScreen}
        options={{ title: "" }}
      ></Stack.Screen>
      <Stack.Screen
        name="QuenMatKhau"
        component={QuenMatKhauScreen}
        options={{ headerShown: false, title: "" }}
      ></Stack.Screen>
    </Stack.Navigator>
  );
}
