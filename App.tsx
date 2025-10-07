import React, { useState } from "react";
import { View, Text, Image, StyleSheet, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function CCCDCard() {
  const [cccd, setCccd] = useState("");
  const [hoTen, setHoTen] = useState("");
  const [gioiTinh, setGioiTinh] = useState("");
  const [quocTich, setQuocTich] = useState("");
  const [queQuan, setQueQuan] = useState("");
  const [noiThuongTru, setNoiThuongTru] = useState("");

  const screenWidth = Dimensions.get("window").width;
  const colWidth = screenWidth / 12;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#66CDAA", "#89CFF0"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, { width: screenWidth * 0.9 }]}
      >
        {/* Ảnh đại diện */}
        <Image
          source={require("../my-app/assets/user.png")}
          style={[styles.avatar, { width: colWidth * 2 }]}
        />

        {/* Thông tin công dân */}
        <View style={[styles.info, { width: colWidth * 10 }]}>
          <Text style={styles.title}>CĂN CƯỚC CÔNG DÂN</Text>
          <Text style={styles.text}>
            Số CCCD: <Text style={styles.bold}>{cccd}</Text>
          </Text>
          <Text style={styles.text}>
            Họ và tên: <Text style={styles.bold}>{hoTen}</Text>
          </Text>
          <Text style={styles.text}>
            Giới tính: <Text style={styles.bold}>{gioiTinh}</Text>
          </Text>
          <Text style={styles.text}>
            Quốc tịch: <Text style={styles.bold}>{quocTich}</Text>
          </Text>
          <Text style={styles.text}>
            Quê quán: <Text style={styles.bold}>{queQuan}</Text>
          </Text>
          <Text style={styles.text}>
            Nơi thường trú: <Text style={styles.bold}>{noiThuongTru}</Text>
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    backgroundColor: "#f2f2f2",
  },
  card: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
  },
  avatar: {
    aspectRatio: 3 / 4,
    borderRadius: 8,
    resizeMode: "cover",
    marginRight: 14,
    backgroundColor: "#fff",
  },
  info: {
    flexDirection: "column",
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#004D40",
    marginBottom: 6,
  },
  text: {
    fontSize: 14,
    color: "#003030",
    marginBottom: 3,
  },
  bold: {
    fontWeight: "bold",
    color: "#002F2F",
  },
});
