import React from "react";
import { View, Text, Button } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ProgressIndicator } from "../Screen/ProgressIndicator";

type RootStackParamList = {
  Screen1: undefined;
  Screen2: undefined;
  Screen3: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, "Screen2">;

const Screen2: React.FC<Props> = ({ navigation }) => {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ProgressIndicator currentStep={2} />
      <Text style={{ margin: 20 }}>This is Screen 2</Text>
      <Button title="Next →" onPress={() => navigation.navigate("Screen3")} />
    </View>
  );
};

export default Screen2;
