import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigationContainer } from "@react-navigation/native";
import QuenMatKhau1 from "../Screen/QuenMatKhau/QuenMatKhau1";
import QuenMatKhau2 from "../Screen/QuenMatKhau/QuenMatKhau2";
import QuenMatKhau3 from "../Screen/QuenMatKhau/QuenMatKhau3";
import {
  QuenMatKhauStackParamList,
  RootStackParamList,
} from "../Types/NavigationTypes";

const Stack = createNativeStackNavigator<QuenMatKhauStackParamList>();

export default function Navigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="QuenMatKhau1">
        <Stack.Screen
          name="QuenMatKhau1"
          component={QuenMatKhau1}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="QuenMatKhau2"
          component={QuenMatKhau2}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="QuenMatKhau3"
          component={QuenMatKhau3}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
