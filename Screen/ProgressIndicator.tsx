import React from "react";
import { View, Text } from "react-native";

type Props = {
  currentStep: number;
};

const steps = ["Step 1", "Step 2", "Step 3"];

export const ProgressIndicator: React.FC<Props> = ({ currentStep }) => {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-around",
        margin: 20,
      }}
    >
      {steps.map((step, index) => {
        const isActive = index + 1 === currentStep;
        return <View key={index} style={{ alignItems: "center" }}></View>;
      })}
    </View>
  );
};
