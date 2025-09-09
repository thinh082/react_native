import { Component } from "react";
import { StyleSheet, Text, View } from "react-native";
class MyComponent extends Component {
  render() {
    return (
      <View style={{ paddingTop: 50 }}>
        <Text>Đây là component</Text>
      </View>
    );
  }
}
const style_component = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#333333",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default MyComponent;
