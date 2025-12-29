import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Crop = {
  id: string;
  name: string;
  code: string;
  icon: string;
};

const crops: Crop[] = [
  { id: "CU", name: "Cucumber", code: "CU", icon: "🥒" },
  { id: "TM", name: "Tomato", code: "TM", icon: "🍅" },
  { id: "BR", name: "Brinjal", code: "BR", icon: "🍆" },
];

export default function SelectCropScreen() {
  const { farmId, farmName } = useLocalSearchParams();
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);

  const renderCrop = ({ item }: { item: Crop }) => {
    const isSelected = selectedCrop === item.id;

    return (
      <Pressable
        style={({ pressed }) => [
          styles.card,
          isSelected && styles.selectedCard,
          pressed && { opacity: 0.85 },
        ]}
        onPress={() => {
          setSelectedCrop(item.id);
          router.push({
            pathname: "/flows/harvest/addEntry",
            params: {
              farmId,
              farmName,
              cropId: item.id,
              cropName: item.name,
            },
          });
        }}
      >
        <View style={styles.cardRow}>
          <Text style={styles.cropIcon}>{item.icon}</Text>

          <View style={{ flex: 1 }}>
            <Text style={styles.cropName}>{item.name}</Text>
            <Text style={styles.cropCode}>{item.code}</Text>
          </View>

          {isSelected && (
            <Ionicons
              name="checkmark-circle"
              size={24}
              color="#2E7D32"
            />
          )}
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🌱 Select Crop</Text>
        <Text style={styles.subtitle}>
          Farm: <Text style={{ fontWeight: "600" }}>{farmName}</Text>
        </Text>
      </View>

      {/* Crop List */}
      <FlatList
        data={crops}
        keyExtractor={(item) => item.id}
        renderItem={renderCrop}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8F5",
    paddingHorizontal: 16,
  },

  header: {
    paddingVertical: 12,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1B5E20",
  },

  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: "#555",
  },

  card: {
    backgroundColor: "#E8F5E9",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },

  selectedCard: {
    borderWidth: 2,
    borderColor: "#2E7D32",
    backgroundColor: "#DFF3E3",
  },

  cardRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  cropIcon: {
    fontSize: 28,
    marginRight: 14,
  },

  cropName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1B5E20",
  },

  cropCode: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
});