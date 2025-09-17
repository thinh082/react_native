import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  Button,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { FontAwesome } from "@expo/vector-icons";
import { useState } from "react";
import { LoginHandle } from "../../services/login";
import { ShowToast } from "../../utils/ToastMessage";

const LoginScreen: React.FC = () => {
  const [errorpassword, setErrorPassword] = useState("");
  const [errorconfirmpassword, setErrorConfirmPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmpassword, setConfirmPassword] = useState("");
  const [showpassword, setShowPassword] = useState(false);
  const [showconfirmpassword, setShowConfirmPassword] = useState(false);
  const handleSubmit = () => {
    // let valid = true;
    // setErrorEmail("");
    // setErrorPassword("");
    // if (email === "") {
    //   setErrorEmail("Email không được rỗng");
    //   valid = false;
    // }
    // if (password === "") {
    //   setErrorPassword("Mật khẩu không được rỗng");
    // }
    // if (!validEmail(email)) {
    //   setErrorEmail("Email không đúng định dạng");
    //   valid = false;
    // }
    // // if (!validPassword(password)) {
    // //   setErrorPassword("Mật khẩu yêu cầu ít nhất 1 chữ in và 1 số");
    // //   valid = false;
    // // }
    // if (valid) {
    //   LoginHandle(email, password)
    //     .then((result) => {
    //       ShowToast(result.statusCode, result.message);
    //     })
    //     .catch((err) => {
    //       console.error(err);
    //       ShowToast(222, err.message);
    //     });
    // }
  };
  const validEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  return (
    <View style={style.container}>
      <Text style={style.tittle}>Quên Mật khẩu</Text>
      <Image
        style={style.logo}
        resizeMode="contain"
        source={require("../assets/logo-khong-background2.png")}
      ></Image>
      <View style={style.inputContainer}>
        <Ionicons
          name="lock-closed-outline"
          size={24}
          color={"#6c757d"}
        ></Ionicons>
        <TextInput
          style={style.input}
          placeholder="Mật khẩu"
          secureTextEntry={!showpassword}
          value={password}
          placeholderTextColor={"#6c757d"}
          onChangeText={setPassword}
        ></TextInput>
        <TouchableOpacity onPress={() => setShowPassword(!showpassword)}>
          <Ionicons
            name={showpassword ? "eye-off-outline" : "eye-outline"}
            size={24}
            color={"#6c757d"}
          ></Ionicons>
        </TouchableOpacity>
      </View>
      {errorpassword ? (
        <Text style={style.errortext}>{errorpassword}</Text>
      ) : null}

      <View style={style.inputContainer}>
        <Ionicons
          name="lock-closed-outline"
          size={24}
          color={"#6c757d"}
        ></Ionicons>
        <TextInput
          style={style.input}
          placeholder="Xác Nhận Mật khẩu"
          secureTextEntry={!showconfirmpassword}
          value={confirmpassword}
          placeholderTextColor={"#6c757d"}
          onChangeText={setConfirmPassword}
        ></TextInput>
        <TouchableOpacity
          onPress={() => setShowConfirmPassword(!showconfirmpassword)}
        >
          <Ionicons
            name={showconfirmpassword ? "eye-off-outline" : "eye-outline"}
            size={24}
            color={"#6c757d"}
          ></Ionicons>
        </TouchableOpacity>
      </View>
      {errorconfirmpassword ? (
        <Text style={style.errortext}>{errorconfirmpassword}</Text>
      ) : null}
      <View style={style.buttonContainer}>
        <TouchableOpacity
          style={[style.button, style.button_login]}
          onPress={() => handleSubmit()}
        >
          <Text style={style.button_text}>Đổi mật khẩu</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FDFDFD",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  tittle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  logo: {
    width: 150,
    height: 150,
  },
  inputContainer: {
    flexDirection: "row",
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    marginBottom: 8,
    width: "100%",
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  input: {
    flex: 1, // phải flex = 1 thì width 100% trên mới hoạt động
    height: 40,
  },
  icon: {
    marginRight: 8,
  },
  rememberContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  rememberText: {
    marginLeft: 8,
    color: "##6c757d",
    flex: 1,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 16,
  },
  button: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  button_login: {
    backgroundColor: "#007bff",
    padding: 16,
    borderRadius: 8,
  },
  button_ForgetPassword: {
    backgroundColor: "#007bff",
    padding: 16,
    borderRadius: 8,
  },
  button_text: {
    color: "#fff",
    fontWeight: "bold",
  },
  link: {
    flexDirection: "row",
    paddingTop: 8,
  },
  errortext: {
    color: "red",
    fontSize: 12,
    alignSelf: "flex-start",
    marginLeft: 10,
    marginBottom: 10,
  },
});
export default LoginScreen;
