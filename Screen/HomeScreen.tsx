import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

const HomeScreen: React.FC = () => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Hi, Fazil</Text>
            <Text style={styles.title}>Where Are you Going?</Text>
          </View>
          <TouchableOpacity style={styles.bellButton} activeOpacity={0.8}>
            <MaterialCommunityIcons
              name="bell-outline"
              size={20}
              color="#111827"
            />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <MaterialCommunityIcons
            name="magnify"
            size={18}
            color="#6B7280"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Find the trip you want"
            placeholderTextColor="#A0AEC0"
          />
        </View>

        {/* Upcoming Trips removed as requested */}

        {/* Category */}
        <Text style={styles.sectionTitle}>Category</Text>
        <View style={styles.categoryRow}>
          <CategoryItem
            color="#5DB4FF"
            label=""
            icon={
              <Ionicons name="airplane-outline" size={28} color="#FFFFFF" />
            }
          />
        </View>

        {/* Flight Recommendations removed as requested */}

        {/* Popular Hotels */}
        <Text style={styles.sectionTitle}>Popular Hotels this week</Text>
      </ScrollView>

      {/* Bottom navigation removed as requested */}
    </SafeAreaView>
  );
};

type CategoryItemProps = {
  color: string;
  label: string;
  icon: React.ReactNode;
};

const CategoryItem: React.FC<CategoryItemProps> = ({ color, label, icon }) => {
  return (
    <View style={styles.categoryWrapper}>
      <View style={[styles.categoryBox, { backgroundColor: color }]}>
        {icon}
      </View>
    </View>
  );
};

// Removed RecommendationCard and related types as per request

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F8FF",
  },
  container: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 12,
  },
  greeting: {
    color: "#8FA0B6",
    fontSize: 14,
  },
  title: {
    color: "#111827",
    fontSize: 20,
    fontWeight: "700",
  },
  bellButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#E7F0FF",
    alignItems: "center",
    justifyContent: "center",
  },
  // removed bellEmoji (no longer used)
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: "#111827",
    fontSize: 14,
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 10,
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  // removed trip/upcoming styles (section deleted)
  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  categoryWrapper: { alignItems: "flex-start", width: "48%" },
  categoryBox: {
    width: "40%",
    aspectRatio: 1,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default HomeScreen;
