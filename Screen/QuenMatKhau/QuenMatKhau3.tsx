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
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { QuenMatKhauStackParamList } from "../../Types/NavigationTypes";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useState } from "react";
import { CommonActions } from "@react-navigation/native";
import { ChangePassword } from "../../services/quenmatkhau";
import { ShowToast } from "../../utils/ToastMessage";
type QuenMatKhau3NavProp = NativeStackNavigationProp<
  QuenMatKhauStackParamList,
  "QuenMatKhau3"
>;
export type QuenMatKhau3RouteProp = RouteProp<
  QuenMatKhauStackParamList,
  "QuenMatKhau3"
>;
const LoginScreen: React.FC = () => {
  const [errorpassword, setErrorPassword] = useState("");
  const [errorconfirmpassword, setErrorConfirmPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmpassword, setConfirmPassword] = useState("");
  const [showpassword, setShowPassword] = useState(false);
  const [showconfirmpassword, setShowConfirmPassword] = useState(false);
  const navigation = useNavigation<QuenMatKhau3NavProp>();
  const route = useRoute<QuenMatKhau3RouteProp>();
  const { email } = route.params;
  const handleSubmit = () => {
    let valid = true;
    if (password.trim() === "" && confirmpassword.trim() === "") {
      valid = false;
      setErrorPassword("Mật khẩu đang rỗng!");
      setErrorConfirmPassword("Mật khẩu xác nhận đang rỗng!");
    }
    if (password != confirmpassword) {
      valid = false;
      ShowToast(222, "Mật khẩu xác nhận không trùng!");
    }
    if (valid) {
      ChangePassword(email, password, confirmpassword)
        .then((result) => {
          ShowToast(result.statusCode, result.message);
          if ((result.statusCode, result.message)) {
            setTimeout(() => {
              navigation.getParent()?.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [
                    {
                      name: "Auth",
                      state: { index: 0, routes: [{ name: "DangNhap" }] },
                    },
                  ],
                })
              );
            }, 2000);
          }
        })
        .catch((error) => {
          ShowToast(222, error.message);
        });
    }
  };

  return (
    <View style={style.container}>
      {/* Nửa hình tròn màu xanh nhạt ở trên cùng */}
      <View style={style.topHalfCircle} />
      
      <Text style={style.tittle}>Quên Mật khẩu</Text>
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
    position: "relative",
  },
  topHalfCircle: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 150,
    backgroundColor: "#e0f2fe",
    borderBottomLeftRadius: 100,
    borderBottomRightRadius: 100,
    zIndex: 0,
  },
  tittle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
    zIndex: 1,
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
    marginTop: 30,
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
