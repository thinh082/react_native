import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import Caculator from "./CaculatorScreen";
import Random from "./Random";
import Profile from "./Profile";
import Splash from "./Splash";
import PhoneActions from "./PhoneActions";
import Discover from "./Discover";

type RouteName = "Home" | "Caculator" | "Random" | "Profile" | "Splash" | "PhoneActions" | "Discover";

export default function MenuScreen() {
  const [route, setRoute] = useState<RouteName>("Home");

  if (route !== "Home") {
    return (
      <View style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setRoute("Home")}>
            <Text style={styles.backText}>{"<"} Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{route}</Text>
          <View style={{ width: 70 }} />
        </View>
        {route === "Caculator" && <Caculator />}
        {route === "Random" && <Random />}
        {route === "Profile" && <Profile />}
        {route === "Splash" && <Splash />}
        {route === "PhoneActions" && <PhoneActions />}
        {route === "Discover" && <Discover />}
      </View>
    );
  }

  const items: Array<{ label: string; route: RouteName }> = [
    { label: "Discover (Khám phá)", route: "Discover" },
    { label: "Caculator", route: "Caculator" },
    { label: "Random", route: "Random" },
    { label: "Profile", route: "Profile" },
    { label: "Splash", route: "Splash" },
    { label: "Phone Actions", route: "PhoneActions" },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Menu</Text>
      {items.map((it) => (
        <TouchableOpacity key={it.route} style={styles.button} onPress={() => setRoute(it.route)}>
          <Text style={styles.buttonText}>{it.label}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 12,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#007AFF",
    borderRadius: 10,
    marginBottom: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#ddd",
    backgroundColor: "#fff",
  },
  backBtn: {
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  backText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
});


