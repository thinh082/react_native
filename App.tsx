import { StatusBar } from "expo-status-bar";
import { StyleSheet, View, TextInput, Text, Button } from "react-native";

export default function App() {
  return (
    <View style={styles.container}>
      <Text>Email: </Text>
      <TextInput
        style={{ height: 40, borderColor: "gray", borderWidth: 1 }}
        placeholder="Nhập Email"
      ></TextInput>
      <Text style={{paddingTop:20,paddingBottom:20}}> Password</Text>
      <TextInput
        style={{ height: 40, borderColor: "gray", borderWidth: 1,paddingBottom:20 }}
        placeholder="Nhập Password"
        secureTextEntry={true}
      ></TextInput>
      <Button 
        title="Nút đăng nhập"
        onPress={() => alert("Đăng nhập thành công!")}
      ></Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    // alignItems: "center",
    padding:16,
    justifyContent: "center",
  },
});
