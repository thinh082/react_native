import { StyleSheet, View, Text, TouchableOpacity, Modal } from "react-native";
import { useState } from "react";

export default function Random() {
  const [number, setNumber] = useState<number>(0);
  const [showDice, setShowDice] = useState<boolean>(false);

  const dicePattern: Record<number, number[]> = {
    1: [5],
    2: [1, 9],
    3: [1, 5, 9],
    4: [1, 3, 7, 9],
    5: [1, 3, 5, 7, 9],
    6: [1, 3, 4, 6, 7, 9],
  };

  const handleRandom = () => {
    const randomValue = Math.floor(Math.random() * 6) + 1;
    setNumber(randomValue);
    setShowDice(true);
    setTimeout(() => setShowDice(false), 1200);
  };

  const renderDots = () => {
    const dots = dicePattern[number] || [];

    const squares = [];
    for (let i = 1; i <= 9; i++) {
      squares.push(
        <View key={i} style={styles.dotWrapper}>
          {dots.includes(i) && <View style={styles.dot} />}
        </View>
      );
    }
    return squares;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.numberText}>
        {number === 0 ? "Ấn để random" : number}
      </Text>

      <TouchableOpacity style={styles.button} onPress={handleRandom}>
        <Text style={styles.buttonText}>Random</Text>
      </TouchableOpacity>

      <Modal transparent visible={showDice} animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.diceBox}>{renderDots()}</View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  numberText: {
    fontSize: 48,
    color: "#000",
    marginBottom: 20,
    fontWeight: "bold",
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#007AFF",
    borderRadius: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "600",
  },

  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  diceBox: {
    width: 140,
    height: 140,
    backgroundColor: "#fff",
    borderRadius: 20,
    borderWidth: 6,
    borderColor: "#000",
    flexDirection: "row",
    flexWrap: "wrap",
  },

  dotWrapper: {
    width: "33.33%",
    height: "33.33%",
    justifyContent: "center",
    alignItems: "center",
  },
  dot: {
    width: 20,
    height: 20,
    backgroundColor: "#000",
    borderRadius: 50,
  },
});
