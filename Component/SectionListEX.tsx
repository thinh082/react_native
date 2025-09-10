import { View, SectionList, Text } from "react-native";
const DATA = [
  {
    tittle: "Fruits",
    data: ["Apple", "Banana", "Orange"],
  },
  {
    tittle: "Vegetables",
    data: ["Carrot", "Broccoli", "Spinach"],
  },
  {
    tittle: "Proteins",
    data: ["Egss", "Chicken", "Fish"],
  },
];
const sectionListEx = () => {
  return (
    <View>
      <SectionList
        sections={DATA}
        keyExtractor={(item, index) => item + index}
        renderItem={({ item }) => (
          <View>
            <Text>{item}</Text>
          </View>
        )}
        renderSectionHeader={({ section }) => <Text>{section.tittle}</Text>}
      ></SectionList>
    </View>
  );
};
export default sectionListEx;
