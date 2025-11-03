// RootNavigator.tsx
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigationContainer } from "@react-navigation/native";
import { RootStackParamList } from "../Types/NavigationTypes";

import { AuthStack } from "../navigation/XacThucStack";
import { MainStack } from "../navigation/MainStack";
import { AdminStack } from "../navigation/AdminStack";

const RootStack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Auth" component={AuthStack} />
        <RootStack.Screen name="Main" component={MainStack} />
        <RootStack.Screen name="Admin" component={AdminStack} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
