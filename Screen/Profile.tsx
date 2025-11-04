import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from "react-native";

export default function Profile() {
  return (
    <View style={styles.container}>
      <Image source={require("../assets/avatar.webp")} style={styles.bg} />

      <Text style={styles.name}>Ali Connors</Text>

      <View style={styles.section}>
        <TouchableOpacity onPress={() => Linking.openURL("tel:6505551234")}>
          <View style={styles.row}>
            <Text style={styles.icon}>📞</Text>
            <Text style={styles.phone}>(650) 555-1234</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => Linking.openURL("mailto:aliconnors@example.com")}
        >
          <Text style={styles.phone}>aliconnors@example.com</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f2f2f2" },
  bg: { width: "100%", height: 300, position: "absolute" },
  name: {
    marginTop: 250,
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    alignSelf: "center",
  },
  section: { marginTop: 30, padding: 20 },
  row: { flexDirection: "row", alignItems: "center", marginVertical: 8 },
  icon: { fontSize: 20, marginRight: 10 },
  phone: { fontSize: 20 },
});
