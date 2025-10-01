import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import jaccardIndex from "./func/jaccardIndex";
import cosineSimilarity from "./func/cosineSimilarity";
import levenshteinDistance from "./func/levenshteinDistance";

export default function App() {
  const [nameA, setNameA] = useState("");
  const [nameB, setNameB] = useState("");

  const Jaccard = () => {
    const result = jaccardIndex(nameA, nameB).toFixed(2);
    Alert.alert("Kết quả", `Độ tương đồng: ${result}`);
  };
  const CosineSimilarity = () => {
    const result = cosineSimilarity(nameA, nameB).toFixed(2);
    Alert.alert("Kết quả", `độ tương đồng: ${result}`);
  };
  const LevenshteinDistance = () => {
    const result = levenshteinDistance(nameA, nameB).toFixed(2);
    Alert.alert("Kết quả", `độ tương đồng ${result}`);
  };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>So sánh độ tương đồng tên</Text>

      <TextInput
        style={styles.input}
        placeholder="Nhập Name A"
        value={nameA}
        onChangeText={setNameA}
      />

      <TextInput
        style={styles.input}
        placeholder="Nhập Name B"
        value={nameB}
        onChangeText={setNameB}
      />

      <TouchableOpacity style={styles.button} onPress={Jaccard}>
        <Text style={styles.buttonText}>
          Tính độ tương đồng với JaccardIndex
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={CosineSimilarity}>
        <Text style={styles.buttonText}>
          Tính độ tương đồng với CosineSimilarity
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={LevenshteinDistance}>
        <Text style={styles.buttonText}>
          Tính độ tương đồng với LevenshteinDistance
        </Text>
      </TouchableOpacity>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f2",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#333",
  },
  input: {
    width: "100%",
    height: 50,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 10,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
