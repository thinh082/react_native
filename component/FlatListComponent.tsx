import {
  Alert,
  StyleSheet,
  FlatList,
  View,
  Text,
  TouchableOpacity,
} from "react-native";
import React from "react";
const DATA = [
  { id: "1", title: "Item 1" },
  { id: "2", title: "Item 2" },
  { id: "3", title: "Item 3" },
  { id: "4", title: "Item 4" },
  { id: "5", title: "Item 5" },
  { id: "6", title: "Item 6" },
  { id: "7", title: "Item 7" },
  { id: "8", title: "Item 8" },
  { id: "9", title: "Item 9" },
  { id: "10", title: "Item 10" },
  { id: "11", title: "Item 11" },
  { id: "12", title: "Item 12" },
  { id: "13", title: "Item 13" },
  { id: "14", title: "Item 14" },
  { id: "15", title: "Item 15" },
  { id: "16", title: "Item 16" },
  { id: "17", title: "Item 17" },
  { id: "18", title: "Item 18" },
  { id: "19", title: "Item 19" },
  { id: "20", title: "Item 20" },
  { id: "21", title: "Item 21" },
  { id: "22", title: "Item 22" },
  { id: "23", title: "Item 23" },
  { id: "24", title: "Item 24" },
  { id: "25", title: "Item 25" },
  { id: "26", title: "Item 26" },
  { id: "27", title: "Item 27" },
  { id: "28", title: "Item 28" },
  { id: "29", title: "Item 29" },
  { id: "30", title: "Item 30" },
  { id: "31", title: "Item 31" },
  { id: "32", title: "Item 32" },
  { id: "33", title: "Item 33" },
  { id: "34", title: "Item 34" },
  { id: "35", title: "Item 35" },
  { id: "36", title: "Item 36" },
  { id: "37", title: "Item 37" },
  { id: "38", title: "Item 38" },
  { id: "39", title: "Item 39" },
  { id: "40", title: "Item 40" },
  { id: "41", title: "Item 41" },
  { id: "42", title: "Item 42" },
  { id: "43", title: "Item 43" },
  { id: "44", title: "Item 44" },
  { id: "45", title: "Item 45" },
  { id: "46", title: "Item 46" },
  { id: "47", title: "Item 47" },
  { id: "48", title: "Item 48" },
  { id: "49", title: "Item 49" },
  { id: "50", title: "Item 50" },
  { id: "51", title: "Item 51" },
  { id: "52", title: "Item 52" },
  { id: "53", title: "Item 53" },
  { id: "54", title: "Item 54" },
  { id: "55", title: "Item 55" },
  { id: "56", title: "Item 56" },
  { id: "57", title: "Item 57" },
  { id: "58", title: "Item 58" },
  { id: "59", title: "Item 59" },
  { id: "60", title: "Item 60" },
  { id: "61", title: "Item 61" },
  { id: "62", title: "Item 62" },
  { id: "63", title: "Item 63" },
  { id: "64", title: "Item 64" },
  { id: "65", title: "Item 65" },
  { id: "66", title: "Item 66" },
  { id: "67", title: "Item 67" },
  { id: "68", title: "Item 68" },
  { id: "69", title: "Item 69" },
  { id: "70", title: "Item 70" },
  { id: "71", title: "Item 71" },
  { id: "72", title: "Item 72" },
  { id: "73", title: "Item 73" },
  { id: "74", title: "Item 74" },
  { id: "75", title: "Item 75" },
  { id: "76", title: "Item 76" },
  { id: "77", title: "Item 77" },
  { id: "78", title: "Item 78" },
  { id: "79", title: "Item 79" },
  { id: "80", title: "Item 80" },
  { id: "81", title: "Item 81" },
  { id: "82", title: "Item 82" },
  { id: "83", title: "Item 83" },
  { id: "84", title: "Item 84" },
  { id: "85", title: "Item 85" },
  { id: "86", title: "Item 86" },
  { id: "87", title: "Item 87" },
  { id: "88", title: "Item 88" },
  { id: "89", title: "Item 89" },
  { id: "90", title: "Item 90" },
  { id: "91", title: "Item 91" },
  { id: "92", title: "Item 92" },
  { id: "93", title: "Item 93" },
  { id: "94", title: "Item 94" },
  { id: "95", title: "Item 95" },
  { id: "96", title: "Item 96" },
  { id: "97", title: "Item 97" },
  { id: "98", title: "Item 98" },
  { id: "99", title: "Item 99" },
  { id: "100", title: "Item 100" },
];
interface ItemProps {
  item: { id: string; title: string };
  onPress: () => void;
}
const Item = (item: ItemProps) => {
  return (
    <TouchableOpacity onPress={item.onPress}>
      {" "}
      <View
        style={{
          padding: 10,
          borderBottomWidth: 1,
          borderColor: "#cccc",
          margin: 10,
          backgroundColor: "lightblue",
        }}
      >
        <Text>id : {item.item.id}</Text>
        <Text>title: {item.item.title}</Text>
      </View>
    </TouchableOpacity>
  );
};
const handle = (item) => {
  Alert.alert("Item pressed", `'Bạn đã ấn vào item ${item.id} `);
};
const FlatListEx = () => {
  return (
    <FlatList
      data={DATA}
      renderItem={({ item }) => (
        <Item item={item} onPress={() => handle(item)}></Item>
      )}
      keyExtractor={(item) => item.id}
    ></FlatList>
  );
};

export default FlatListEx;
