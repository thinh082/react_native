import { View, Text } from "react-native";
import React from "react";
interface InformProps {
  ten: string;
  diachi?: string;
}
const GreetingComponent = (props: InformProps) => {
  return (
    <View>
      <Text>Tên : {props.ten}</Text>
      {props.diachi && <Text>Địa chỉ : {props.diachi}</Text>}
    </View>
  );
};
export default GreetingComponent;
