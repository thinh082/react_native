import React, { useRef } from "react";
import {
  View,
  Button,
  Animated,
  Image,
  TouchableOpacity,
  Text,
} from "react-native";

export default function BaiTap1() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const fadeIn = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };

  const fadeOut = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };

  const rotate = () => {
    Animated.timing(rotateAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start(() => rotateAnim.setValue(0)); // reset về 0 sau khi xoay xong
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Animated.Image
        source={require("../assets/school.webp")}
        style={{
          width: 150,
          height: 150,
          opacity: fadeAnim,
          marginBottom: 20,
          transform: [{ rotate: spin }],
        }}
      />
      <View style={{ flexDirection: "row" }}>
        <Button title="Fade In" onPress={fadeIn} />
        <Button title="Fade Out" onPress={fadeOut} />
        <Button title="Rotate" onPress={rotate} />
      </View>
    </View>
  );
}
