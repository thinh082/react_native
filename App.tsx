import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// import 3 screen
import Screen1 from "../my-app/Screen/Screen1";
import Screen2 from "../my-app/Screen/Screen2";
import Screen3 from "../my-app/Screen/Screen3";

export type RootStackParamList = {
  Screen1: undefined;
  Screen2: undefined;
  Screen3: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Screen1">
        <Stack.Screen
          name="Screen1"
          component={Screen1}
          options={{ title: "Step 1" }}
        />
        <Stack.Screen
          name="Screen2"
          component={Screen2}
          options={{ title: "Step 2" }}
        />
        <Stack.Screen
          name="Screen3"
          component={Screen3}
          options={{ title: "Step 3" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
