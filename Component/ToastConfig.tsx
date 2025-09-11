import { StyleSheet, View, Text } from "react-native";
import { ToastConfig } from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
export const toastConfig: ToastConfig = {
  success: ({ text1, text2 }: any) => (
    <View style={[styles.toastContainer, styles.successToast]}>
      {/* <Text style={styles.successTitle}>{text1}</Text> */}
      <Ionicons
        name="checkmark-circle-outline"
        size={24}
        color={"#4F8A10"}
        style={{ marginRight: 8 }}
      ></Ionicons>
      {text2 ? <Text style={styles.succesSubtitle}>{text2}</Text> : null}
    </View>
  ),
  error: ({ text1, text2 }: any) => (
    <View style={[styles.toastContainer, styles.ErrorToast]}>
      {/* <Text style={styles.errorTittle}>{text1}</Text> */}
      <Ionicons
        name="alert-circle-outline"
        size={24}
        color={"#D8000C"}
        style={{ marginRight: 8 }}
      ></Ionicons>
      {text2 ? <Text style={styles.errorSubtitle}>{text2}</Text> : null}
    </View>
  ),
};
const styles = StyleSheet.create({
  toastContainer: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    marginHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  successToast: {
    backgroundColor: "#DFF2BF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  successTitle: {
    color: "#4F8A10",
    fontSize: 16,
    fontWeight: "bold",
  },
  succesSubtitle: {
    color: "#4F8A10",
    fontSize: 14,
  },
  ErrorToast: {
    backgroundColor: "#FFD2D2",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  errorTittle: {
    color: "#D8000C",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorSubtitle: {
    color: "#D8000c",
    fontSize: 14,
  },
});
