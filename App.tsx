import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function App() {
  return (
    <ScrollView pagingEnabled={true} horizontal>
      <View
        style={{
          width: 250,
          height: 350,
          justifyContent: "center",
          backgroundColor: "blue",
          borderWidth: 1,
          borderBlockColor: "black",
          marginBottom: 20,
          marginLeft: 20,
        }}
      >
        <Text>Trang 1</Text>
      </View>
      <View
        style={{
          width: 250,
          height: 350,
          justifyContent: "center",
          backgroundColor: "pink",
          borderWidth: 1,
          borderBlockColor: "black",
          marginBottom: 20,
          marginLeft: 20,
        }}
      >
        <Text>Trang 2</Text>
      </View>
      <View
        style={{
          width: 250,
          height: 350,
          justifyContent: "center",
          backgroundColor: "gray",
          borderWidth: 1,
          borderBlockColor: "black",
          marginBottom: 20,
          marginLeft: 20,
        }}
      >
        <Text>Trang 3</Text>
      </View>
      <View
        style={{
          width: 250,
          height: 350,
          justifyContent: "center",
          backgroundColor: "yellow",
          borderWidth: 1,
          borderBlockColor: "black",
          marginBottom: 20,
          marginLeft: 20,
        }}
      >
        <Text>Trang 4</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
