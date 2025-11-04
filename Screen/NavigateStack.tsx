import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import Caculator from "./CaculatorScreen";
import Splash from "./Splash";
import LoadingOverlay from "./LoadingOverlay";
import Profile from "./Profile";
import Random from "./Random";

const Stack = createNativeStackNavigator();

export default function Navigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Caculator" screenOptions={{ headerShown: true }}>
        <Stack.Screen name="Caculator" component={Caculator} />
        <Stack.Screen name="Splash" component={Splash} />
        <Stack.Screen name="Loading" component={LoadingOverlay} />
        <Stack.Screen name="Profile" component={Profile} />
        <Stack.Screen name="Random" component={Random} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}


