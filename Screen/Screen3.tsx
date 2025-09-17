import React from "react";
import { View, Text, Button } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ProgressIndicator } from "../Screen/ProgressIndicator";

type RootStackParamList = {
  Screen1: undefined;
  Screen2: undefined;
  Screen3: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, "Screen3">;

const Screen3: React.FC<Props> = ({ navigation }) => {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ProgressIndicator currentStep={3} />
      <Text style={{ margin: 20 }}>This is Screen 3</Text>
      <Button title="Finish" onPress={() => navigation.navigate("Screen1")} />
    </View>
  );
};

export default Screen3;
