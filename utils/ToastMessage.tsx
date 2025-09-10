import Toast from "react-native-toast-message";
const handle = (statusCode: number, message: string) => {
  if (statusCode === 200) {
    Toast.show({
      type: "success",
      text1: "Thành công",
      text2: message,
      text1Style: { fontSize: 18, fontWeight: "bold", color: "#000" },
      text2Style: { fontSize: 14, color: "#000" },
    });
  } else if (statusCode === 500) {
    Toast.show({
      type: "error",
      text1: "Thất bại",
      text2: message,
      text1Style: { fontSize: 18, fontWeight: "bold", color: "#000" },
      text2Style: { fontSize: 14, color: "#000" },
    });
  } else {
    Toast.show({
      type: "error",
      text1: "Thất bại",
      text2: message,
      text1Style: { fontSize: 18, fontWeight: "bold", color: "#000" },
      text2Style: { fontSize: 14, color: "#000" },
    });
  }
};
