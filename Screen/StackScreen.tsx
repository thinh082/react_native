import React from "react";
import Main from "./MainScreen";
import Register from "./RegisterScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RootStackParamList } from "../Type/TypeNavigate";
import HelloWorld from "./HelloWorldScreen";
import { NavigationContainer } from "@react-navigation/native";
const Stack = createNativeStackNavigator<RootStackParamList>();
const StackScreen = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Main">
        <Stack.Screen
          name="Main"
          component={Main}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="HelloWorld"
          component={HelloWorld}
          options={{ title: "" }}
        />
        <Stack.Screen
          name="Register"
          component={Register}
          options={{ title: "" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
export default StackScreen;
