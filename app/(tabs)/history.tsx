import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  deleteHarvestEntry,
  getAllHarvestEntries,
} from "../db/database";

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8F5",
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  bold: {
    fontWeight: "700",
    fontSize: 15,
  },
  amount: {
    fontWeight: "700",
    color: "#2E7D32",
  },
  sub: {
    color: "#555",
    marginBottom: 6,
  },

  summaryCard: {
    backgroundColor: "#e8f5e9",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    elevation: 2,
  },
  summaryItem: {
    alignItems: "center",
    flex: 1,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#555",
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
  },

  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  filterBtn: {
    backgroundColor: "#f1f8e9",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#33691e",
  },
  clearBtn: {
    marginLeft: "auto",
  },
});

/* ---------------- COMPONENT ---------------- */

export default function HarvestHistory() {
  /* ---------- STATE ---------- */
  const [list, setList] = useState<any[]>([]);
  const [filteredList, setFilteredList] = useState<any[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<string>("ALL");
  const [selectedCrop, setSelectedCrop] = useState<string>("ALL");

  /* ---------- LOAD DATA ---------- */
  const loadData = async () => {
    const data = await getAllHarvestEntries();
    setList(data);
    setFilteredList(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ---------- DELETE ---------- */
  const handleDelete = (item: any) => {
    console.log("Delete", item);
    Alert.alert(
      "Confirm Delete",
      `Farm: ${item.farmName}
Crop: ${item.cropName}
Amount: ₹${item.amount}`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteHarvestEntry(item.id);
            loadData();
          },
        },
      ]
    );
  };

  /* ---------- FILTER ---------- */
  useEffect(() => {
    let temp = list;

    if (selectedFarm !== "ALL") {
      temp = temp.filter((i) => i.farmName === selectedFarm);
    }

    if (selectedCrop !== "ALL") {
      temp = temp.filter((i) => i.cropName === selectedCrop);
    }

    setFilteredList(temp);
  }, [selectedFarm, selectedCrop, list]);

  /* ---------- SUMMARY ---------- */
  const totalWeight = filteredList.reduce(
    (sum, i) => sum + Number(i.finalWeight || 0),
    0
  );

  const totalAmount = filteredList.reduce(
    (sum, i) => sum + Number(i.amount || 0),
    0
  );

  const totalEntries = filteredList.length;

  /* ---------- RENDER ITEM ---------- */
  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onLongPress={() => handleDelete(item)}
    >
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.bold}>{item.date}</Text>
          <Text style={styles.amount}>₹ {item.amount}</Text>
        </View>

        <Text style={styles.sub}>
          {item.farmName} • {item.cropName}
        </Text>

        <View style={styles.row}>
          <Text>⚖ {item.finalWeight} kg</Text>
          <Text>₹{item.rate}/kg</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  /* ---------- UI ---------- */
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🌾 Harvest History</Text>

      {/* SUMMARY */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>⚖️ Total Weight</Text>
          <Text style={styles.summaryValue}>{totalWeight} kg</Text>
        </View>

        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>💰 Total Amount</Text>
          <Text style={[styles.summaryValue, { color: "#2e7d32" }]}>
            ₹ {totalAmount}
          </Text>
        </View>

        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>🧾 Entries</Text>
          <Text style={styles.summaryValue}>{totalEntries}</Text>
        </View>
      </View>

      {/* FILTERS */}
      <View style={styles.filterBar}>
        <TouchableOpacity
          style={styles.filterBtn}
          onPress={() =>
            setSelectedFarm(
              selectedFarm === "Rajpura" ? "Satpuda" : "Rajpura"
            )
          }
        >
          <Text style={styles.filterText}>
            🌾 {selectedFarm === "ALL" ? "All Farms" : selectedFarm}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.filterBtn}
          onPress={() =>
            setSelectedCrop(
              selectedCrop === "Cucumber" ? "Tomato" : "Cucumber"
            )
          }
        >
          <Text style={styles.filterText}>
            🥒 {selectedCrop === "ALL" ? "All Crops" : selectedCrop}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.clearBtn}
          onPress={() => {
            setSelectedFarm("ALL");
            setSelectedCrop("ALL");
          }}
        >
          <Text style={{ color: "#d32f2f", fontWeight: "600" }}>Clear</Text>
        </TouchableOpacity>
      </View>

      {/* LIST */}
      <FlatList
        data={filteredList}
        renderItem={renderItem}
        keyExtractor={(item) => String(item.id)}
      />
    </View>
  );
}