import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { StyleSheet, View, Text, TextInput, Button } from "react-native";
import React, { useState } from "react";
import { RootStackParamList } from "../types/NavigationTypes";
type Screen1Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Screen1">;
};
const Screen1: React.FC<Screen1Props> = ({ navigation }) => {
  const [name, setName] = useState<string>("");
  const handleSubmit = () => {
    if (name.trim() !== "") {
      navigation.navigate("Screen2", { name });
    } else {
      alert("Nhập tên của bạn vô");
    }
  };
  return (
    <View style={styles.screen}>
      <Text style={styles.tittle}>Nhập tên của bạn</Text>
      <TextInput
        style={styles.input}
        placeholder="tên của bạn"
        onChangeText={setName}
        value={name}
      ></TextInput>
      <Button title="Next" onPress={handleSubmit}></Button>
    </View>
  );
};
export default Screen1;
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
  input: {
    width: "100%",
    height: 40,
    borderColor: "#ccc",
    marginBottom: 20,
    borderWidth: 1,
    borderRadius: 5,
    backgroundColor: "#fff",
    paddingHorizontal: 10,
  },
});
