import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Farm = {
  id: string;
  name: string;
  soil: string;
  soilType: "black" | "sandy";
  area: string;
  crops: string;
};

const farms: Farm[] = [
  {
    id: "1",
    name: "Rajpura",
    soil: "Black",
    soilType: "black",
    crops: "Tomato, Chana,Cucumber, Potato",
    area: "10,000 m²"
  },
  {
    id: "2",
    name: "Satpuda",
    soil: "Sandy",
    soilType: "sandy",
    crops: "Cucumber, Potato,Cabbage",
    area: "12,000 m²"
  }
];

export default function SelectFarmScreen() {

  // ✅ 1️⃣ State FIRST
  const [selectedFarm, setSelectedFarm] = useState<string | null>(null);

  // ✅ 2️⃣ Then renderFarm
  const renderFarm = ({ item }: { item: Farm }) => {
    const isSelected = selectedFarm === item.id;
    return (
      <TouchableOpacity
        style={[styles.card, isSelected && styles.selectedCard]}
       onPress={() => {
  setSelectedFarm(item.id);

  router.push({
  pathname: "/flows/harvest/selectCrop",
  params: {
    farmId: item.id,
    farmName: item.name,
  },
});
}}
activeOpacity={0.8}

      >
        <View style={styles.row}>
          <Text style={styles.farmName}>🌾 {item.name}</Text>
          {isSelected && (
            <Ionicons
              name="checkmark-circle"
              size={20}
              color="#2E7D32"
            />
          )}
        </View>

        <Text style={styles.info}>🌱 Crops: {item.crops}</Text>
        <Text style={styles.info}>📐 Area: {item.area}</Text>
      </TouchableOpacity>
    );
  };
// ✅ 3️⃣ MAIN RETURN
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F6F8F5" }}>
      <View style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🌾 Select Your Farm</Text>
          <Text style={styles.subtitle}>
            Manage crops, fertigation & expenses
          </Text>
        </View>

        {/* List */}
        <FlatList<Farm>
          data={farms}
          renderItem={renderFarm}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 14 }}
        />

        {/* Footer */}
        <TouchableOpacity style={styles.addFarmBtn}>
          <Ionicons name="add-circle-outline" size={22} color="#2E7D32" />
          <Text style={styles.addFarmText}>Add New Farm</Text>
        </TouchableOpacity>

        {/* FAB */}
        <TouchableOpacity style={styles.fab}>
          <Ionicons name="ellipsis-vertical" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f6f8f6",
    paddingHorizontal: 14
  },

 header: {
  paddingHorizontal: 16,
  paddingTop: 8,
  paddingBottom: 12,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1b5e20"
  },
  subtitle: {
    fontSize: 13,
    color: "#666"
  },

  card: {
    backgroundColor: "#e8f5e9",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: "#2e7d32",
    backgroundColor: "#dcedc8"
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  farmName: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1b5e20"
  },

  badgeRow: {
    marginVertical: 6
  },
  soilBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  blackSoil: {
    backgroundColor: "#424242"
  },
  sandySoil: {
    backgroundColor: "#d7ccc8"
  },
  badgeText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "500"
  },

  info: {
    fontSize: 13,
    color: "#333",
    marginTop: 2
  },

addFarmBtn: {
  margin: 16,
  paddingVertical: 14,
  borderRadius: 14,
  backgroundColor: "#E8F5E9",
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  },

  addFarmText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "600",
    color: "#2e7d32"
  },

  fab: {
  position: "absolute",
  right: 20,
  bottom: 90,   // navigation bar + footer safe
  width: 56,
  height: 56,
  borderRadius: 28,
  backgroundColor: "#2E7D32",
  justifyContent: "center",
  alignItems: "center",
  elevation: 5,
  }
});