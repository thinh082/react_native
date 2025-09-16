import { RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../types/NavigationTypes";
import { StackNavigationProp } from "@react-navigation/stack";
import { StyleSheet, Button, View, Text } from "react-native";

type Screen2Props = {
  route: RouteProp<RootStackParamList, "Screen2">;
  navigation: StackNavigationProp<RootStackParamList, "Screen2">;
};
const Screen2: React.FC<Screen2Props> = ({ route, navigation }) => {
  const name = route.params.name;
  return (
    <View style={styles.screen}>
      <Text style={styles.tittle}>{name}</Text>
      <Button title="Go Back" onPress={() => navigation.goBack()}></Button>
    </View>
  );
};
export default Screen2;
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "lightblue",
  },
  tittle: {
    fontSize: 24,
    marginBottom: 20,
  },
});
