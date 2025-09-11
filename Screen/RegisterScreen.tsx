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
import { useState } from "react";
import { LoginHandle } from "../services/login";
import { ShowToast } from "../utils/ToastMessage";

const RegisterScreen: React.FC = () => {
  const [password, setPassword] = useState("");
  const [showpassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [email, setEmail] = useState("");
  const [erroremail, setErrorEmail] = useState("");
  const [errorpassword, setErrorPassword] = useState("");

  const handleLogin = () => {
    let valid = true;
    setErrorEmail("");
    setErrorPassword("");
    if (email === "") {
      setErrorEmail("Email không được rỗng");
      valid = false;
    }
    if (password === "") {
      setErrorPassword("Mật khẩu không được rỗng");
    }
    if (!validEmail(email)) {
      setErrorEmail("Email không đúng định dạng");
      valid = false;
    }
    // if (!validPassword(password)) {
    //   setErrorPassword("Mật khẩu yêu cầu ít nhất 1 chữ in và 1 số");
    //   valid = false;
    // }
    if (valid) {
      LoginHandle(email, password)
        .then((result) => {
          ShowToast(result.statusCode, result.message);
        })
        .catch((err) => {
          console.error(err);
          ShowToast(222, err.message);
        });
    }
  };
  const validPassword = (password: string): boolean => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    return passwordRegex.test(password);
  };
  const validEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  return (
    <View style={style.container}>
      <Text style={style.tittle}>Giao diện đăng ký</Text>
      <Image
        style={style.logo}
        resizeMode="contain"
        source={require("../assets/logo-khong-background2.png")}
      ></Image>
      <View style={style.inputContainer}>
        <Ionicons
          name="person-sharp"
          size={24}
          color={"#6c757d"}
          style={style.icon}
        ></Ionicons>
        <TextInput
          placeholder="UserName"
          keyboardType="default"
          placeholderTextColor="#6c757d"
          style={style.input}
          value={email}
          onChangeText={setEmail}
        ></TextInput>
      </View>
      <View style={style.inputContainer}>
        <Ionicons
          name="mail-outline"
          size={24}
          color={"#6c757d"}
          style={style.icon}
        ></Ionicons>
        <TextInput
          placeholder="Email"
          keyboardType="email-address"
          placeholderTextColor="#6c757d"
          style={style.input}
          value={email}
          onChangeText={setEmail}
        ></TextInput>
      </View>
      {erroremail ? <Text style={style.errortext}>{erroremail}</Text> : null}
      <View style={style.inputContainer}>
        <Ionicons
          name="lock-closed-outline"
          size={24}
          color={"#6c757d"}
        ></Ionicons>
        <TextInput
          style={style.input}
          placeholder="Password"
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
          placeholder="Confirm Password"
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
      <View style={style.container_2}>
        <TouchableOpacity style={style.fileButton}>
          <Ionicons name="document-attach-outline" size={22} color="#495057" />
          <Text style={style.fileButtonText}>Choose file Your Avatar</Text>
        </TouchableOpacity>
      </View>
      <View style={style.buttonContainer}>
        <TouchableOpacity
          style={[style.button, style.button_login]}
          onPress={() => handleLogin()}
        >
          <Text style={style.button_text}>Đăng Ký</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[style.button, style.button_ForgetPassword]}>
          <Text style={style.button_text}>Hủy</Text>
        </TouchableOpacity>
      </View>
      <View style={style.link}>
        <Text>Bạn đã có tài khoản?</Text>
        <TouchableOpacity style={{ marginLeft: 8 }}>
          <Text style={{ color: "blue" }}>Đăng nhập</Text>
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
    backgroundColor: "#D8000C",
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
  container_2: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  fileButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#ced4da",
    borderRadius: 6,
    backgroundColor: "#f8f9fa",
    marginBottom: 20,
  },
  fileButtonText: {
    marginLeft: 6,
    justifyContent: "flex-start",
    fontSize: 14,
    color: "#495057",
  },
  fileName: {
    marginLeft: 10,
    fontSize: 14,
    color: "#212529",
    flexShrink: 1,
  },
});
export default RegisterScreen;
