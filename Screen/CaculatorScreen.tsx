import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
export default function Caculator() {
  return (
    <View style={styles.container}>
      <View style={styles.container_input}>
        <Text style={styles.input_text_khong}>0</Text>
      </View>
      <View style={styles.container_input}>
        <TouchableOpacity style={styles.input_kitu}>
          <Text style={styles.input_text}>(</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_kitu}>
          <Text style={styles.input_text}>)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_kitu}>
          <Text style={styles.input_text}>%</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_kitu}>
          <Text style={styles.input_text}>AC</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.container_input}>
        <TouchableOpacity style={styles.input_so}>
          <Text style={styles.input_text}>7</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_so}>
          <Text style={styles.input_text}>8</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_so}>
          <Text style={styles.input_text}>9</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_kitu}>
          <Text style={styles.input_text}>/</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.container_input}>
        <TouchableOpacity style={styles.input_so}>
          <Text style={styles.input_text}>4</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_so}>
          <Text style={styles.input_text}>5</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_so}>
          <Text style={styles.input_text}>6</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_kitu}>
          <Text style={styles.input_text}>x</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.container_input}>
        <TouchableOpacity style={styles.input_so}>
          <Text style={styles.input_text}>1</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_so}>
          <Text style={styles.input_text}>2</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_so}>
          <Text style={styles.input_text}>3</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_kitu}>
          <Text style={styles.input_text}>-</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.container_input}>
        <TouchableOpacity style={styles.input_so}>
          <Text style={styles.input_text}>0</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_kitu}>
          <Text style={styles.input_text}>.</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_bang}>
          <Text style={styles.input_text_bang}>=</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.input_kitu}>
          <Text style={styles.input_text}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  container_input: {
    flexDirection: "row",
    height: 100,
  },
  input_kitu: {
    flex: 1,
    backgroundColor: "lightgray",
    borderWidth: 1,
    borderRadius: 3,
    margin: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  input_so: {
    flex: 1,
    backgroundColor: "#whitesmoke",
    borderWidth: 1,
    borderRadius: 3,
    margin: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  input_bang: {
    flex: 1,
    backgroundColor: "blue",
    borderWidth: 1,
    borderRadius: 3,
    margin: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  input_text_bang: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
  input_text: {
    fontSize: 16,
    fontWeight: "bold",
  },
  input_text_khong: {
    fontSize: 50,
    textAlign: "right",
    flex: 1,
    marginRight: 10,
  },
});
