import React from "react";
import { Text, View, StyleSheet } from "react-native";
import PagerView from "react-native-pager-view";

export default function MyPager() {
  return (
    <PagerView style={styles.pager} initialPage={0}>
      <View key="1" style={styles.page}>
        <Text>Trang 1</Text>
      </View>
      <View key="2" style={styles.page}>
        <Text>Trang 2</Text>
      </View>
    </PagerView>
  );
}

const styles = StyleSheet.create({
  pager: { flex: 1 },
  page: { justifyContent: "center", alignItems: "center" },
});
