import { View, Text, Button } from "react-native";
import React, { useState } from "react";

export default function IncresementComponent() {
  const [count, setCount] = useState(0);
  const increase = () => {
    setCount(count + 1);
  };
  const clearCount = () => {
    setCount(0);
  };
  return (
    <View>
      <Text>{count}</Text>
      <Button
        title="Nút tăng"
        onPress={increase}
        disabled={count === 10}
        color={count === 10 ? "gray" : "blue"}
      />
      <Button
        color={"red"}
        title="Nút xóa điều kiện"
        onPress={clearCount}
      ></Button>
    </View>
  );
}
