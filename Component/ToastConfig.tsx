import { StyleSheet, View, Text } from "react-native";
import { ToastConfig } from "react-native-toast-message";
export const toastConfig: ToastConfig = {
  success: ({ text1, text2 }: any) => (
    <View style={[styles.toastContainer, styles.successToast]}>
      <Text style={styles.successTitle}>{text1}</Text>
      {text2 ? <Text style={styles.succesSubtitle}>{text2}</Text> : null}
    </View>
  ),
  error: ({ text1, text2 }: any) => (
    <View style={[styles.toastContainer, styles.ErrorToast]}>
      <Text style={styles.errorTittle}>{text1}</Text>
      {text2 ? <Text style={styles.errorSubtitle}>{text2}</Text> : null}
    </View>
  ),
};
const styles = StyleSheet.create({
  toastContainer: {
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
