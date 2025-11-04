import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { useState } from "react";

export default function Caculator() {
  const [displayValue, setDisplayValue] = useState<string>("0");
  const [expression, setExpression] = useState<string>("0");
  const [pendingOperator, setPendingOperator] = useState<
    "+" | "-" | "×" | "÷" | null
  >(null);
  const [accumulator, setAccumulator] = useState<number | null>(null);
  const [isNewEntry, setIsNewEntry] = useState<boolean>(true);

  const appendDigit = (digit: string) => {
    setDisplayValue((prev) => {
      const next = isNewEntry ? digit : prev === "0" ? digit : prev + digit;
      setIsNewEntry(false);
      setExpression((e) => (e === "0" || isNewEntry ? digit : e + digit));
      return next;
    });
  };

  const inputDot = () => {
    setDisplayValue((prev) => {
      if (isNewEntry) {
        setIsNewEntry(false);
        setExpression((e) => (e === "0" || isNewEntry ? "0." : e + "."));
        return "0.";
      }
      if (prev.includes(".")) return prev;
      setExpression((e) => e + ".");
      return prev + ".";
    });
  };

  const clearAll = () => {
    setDisplayValue("0");
    setExpression("0");
    setPendingOperator(null);
    setAccumulator(null);
    setIsNewEntry(true);
  };

  const toggleSign = () => {
    setDisplayValue((prev) => {
      const val = parseFloat(prev) * -1;
      const next = (Number.isNaN(val) ? 0 : val).toString();
      setExpression((e) => {
        // Đơn giản: thay thế chuỗi cuối cùng bằng giá trị đổi dấu
        const parts = e.trim().split(/([+\-×÷])/);
        parts[parts.length - 1] = next;
        return parts.join("");
      });
      return next;
    });
  };

  const percent = () => {
    setDisplayValue((prev) => {
      const val = parseFloat(prev) / 100;
      const next = (Number.isFinite(val) ? val : 0).toString();
      setExpression((e) => {
        const parts = e.trim().split(/([+\-×÷])/);
        parts[parts.length - 1] = next;
        return parts.join("");
      });
      return next;
    });
  };

  const performPending = (current: number) => {
    if (pendingOperator == null || accumulator == null) return current;
    switch (pendingOperator) {
      case "+":
        return accumulator + current;
      case "-":
        return accumulator - current;
      case "×":
        return accumulator * current;
      case "÷":
        return current === 0 ? NaN : accumulator / current;
      default:
        return current;
    }
  };

  const setOperator = (op: "+" | "-" | "×" | "÷") => {
    const current = parseFloat(displayValue);
    if (accumulator == null) {
      setAccumulator(current);
    } else if (!isNewEntry) {
      const result = performPending(current);
      setAccumulator(result);
      setDisplayValue(Number.isNaN(result) ? "Error" : String(result));
    }
    setPendingOperator(op);
    setIsNewEntry(true);
    setExpression((prev) => {
      // Nếu cuối đã là toán tử thì thay thế, ngược lại thêm mới
      if (/([+\-×÷])$/.test(prev)) {
        return prev.slice(0, -1) + op;
      }
      return (prev === "0" ? displayValue : prev) + op;
    });
  };

  const evaluate = () => {
    const current = parseFloat(displayValue);
    const result = performPending(current);
    const printable =
      Number.isNaN(result) || !Number.isFinite(result)
        ? "Error"
        : String(result);
    setDisplayValue(printable);
    setExpression((prev) => prev + "=");
    setAccumulator(null);
    setPendingOperator(null);
    setIsNewEntry(true);
  };

  return (
    <View style={styles.container}>
      {/* Khu vực hiển thị */}
      <View style={styles.displayContainer}>
        <Text style={styles.expressionText}>{expression}</Text>
        <Text style={styles.resultText}>{displayValue}</Text>
      </View>

      {/* Hàng phím điều khiển */}
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.button, styles.buttonControl]}
          onPress={clearAll}
        >
          <Text style={[styles.buttonText, styles.buttonTextDark]}>C</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonControl]}
          onPress={toggleSign}
        >
          <Text style={[styles.buttonText, styles.buttonTextDark]}>±</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonControl]}
          onPress={percent}
        >
          <Text style={[styles.buttonText, styles.buttonTextDark]}>%</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonOperator]}
          onPress={() => setOperator("÷")}
        >
          <Text style={styles.buttonText}>÷</Text>
        </TouchableOpacity>
      </View>

      {/* Hàng 7 8 9 × */}
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.button, styles.buttonNumber]}
          onPress={() => appendDigit("7")}
        >
          <Text style={styles.buttonText}>7</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonNumber]}
          onPress={() => appendDigit("8")}
        >
          <Text style={styles.buttonText}>8</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonNumber]}
          onPress={() => appendDigit("9")}
        >
          <Text style={styles.buttonText}>9</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonOperator]}
          onPress={() => setOperator("×")}
        >
          <Text style={styles.buttonText}>×</Text>
        </TouchableOpacity>
      </View>

      {/* Hàng 4 5 6 − */}
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.button, styles.buttonNumber]}
          onPress={() => appendDigit("4")}
        >
          <Text style={styles.buttonText}>4</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonNumber]}
          onPress={() => appendDigit("5")}
        >
          <Text style={styles.buttonText}>5</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonNumber]}
          onPress={() => appendDigit("6")}
        >
          <Text style={styles.buttonText}>6</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonOperator]}
          onPress={() => setOperator("-")}
        >
          <Text style={styles.buttonText}>−</Text>
        </TouchableOpacity>
      </View>

      {/* Hàng 1 2 3 + */}
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.button, styles.buttonNumber]}
          onPress={() => appendDigit("1")}
        >
          <Text style={styles.buttonText}>1</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonNumber]}
          onPress={() => appendDigit("2")}
        >
          <Text style={styles.buttonText}>2</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonNumber]}
          onPress={() => appendDigit("3")}
        >
          <Text style={styles.buttonText}>3</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonOperator]}
          onPress={() => setOperator("+")}
        >
          <Text style={styles.buttonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Hàng 0 . = */}
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.button, styles.buttonNumber, styles.buttonZero]}
          onPress={() => appendDigit("0")}
        >
          <Text style={[styles.buttonText, styles.buttonZeroText]}>0</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonNumber]}
          onPress={inputDot}
        >
          <Text style={styles.buttonText}>.</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonEqual]}
          onPress={evaluate}
        >
          <Text style={styles.buttonText}>=</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "flex-end",
    paddingHorizontal: 12,
    paddingBottom: 16,
  },
  displayContainer: {
    paddingHorizontal: 8,
    paddingVertical: 16,
    alignItems: "flex-end",
  },
  expressionText: {
    color: "#8E8E93",
    fontSize: 28,
    marginBottom: 8,
  },
  resultText: {
    color: "#fff",
    fontSize: 56,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 80,
  },
  button: {
    flex: 1,
    marginHorizontal: 6,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontSize: 24,
    color: "#fff",
    fontWeight: "600",
  },
  buttonTextDark: {
    color: "#000",
  },
  buttonNumber: {
    backgroundColor: "#2C2C2E",
  },
  buttonControl: {
    backgroundColor: "#D4D4D2",
  },
  buttonOperator: {
    backgroundColor: "#FF9500",
  },
  buttonEqual: {
    backgroundColor: "#FF9500",
  },
  buttonZero: {
    flex: 2,
    alignItems: "flex-start",
    paddingLeft: 24,
  },
  buttonZeroText: {
    textAlign: "left",
    width: "100%",
  },
});
