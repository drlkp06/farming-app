import { useRouter } from "expo-router";
import * as SQLite from "expo-sqlite";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type Entry = {
  id: number;
  farm: string;
  crop: string;
  type: string;
  value: string;
  date: string;
};

export default function Entries() {
  const router = useRouter();

  const [entries, setEntries] = useState<Entry[]>([]);
  const [farmFilter, setFarmFilter] = useState("ALL");
  const [cropFilter, setCropFilter] = useState("ALL");

  const [farmModal, setFarmModal] = useState(false);
  const [cropModal, setCropModal] = useState(false);

  const styles = StyleSheet.create({
    filterBtn: {
      flex: 1,
      padding: 12,
      borderRadius: 8,
      backgroundColor: "#eaeaea",
      alignItems: "center",
    },
  });

  // ✅ LOAD ENTRIES
  const loadEntries = async () => {
    try {
      const db = await SQLite.openDatabaseAsync("farming.db");
      const result = await db.getAllAsync<Entry>(
        "SELECT * FROM entries ORDER BY date DESC"
      );
      setEntries(result);
    } catch (e) {
      console.error("Load entries error", e);
      Alert.alert("DB Error", String(e));
    }
  };

  // ✅ DELETE ENTRY
  const deleteEntry = async (id: number) => {
    const db = await SQLite.openDatabaseAsync("farming.db");

    Alert.alert(
      "Delete Entry",
      "Are you sure you want to delete this entry?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await db.runAsync("DELETE FROM entries WHERE id = ?", id);
            loadEntries();
          },
        },
      ]
    );
  };

  // ✅ EFFECT
  useEffect(() => {
    loadEntries();
  }, []);

  return (
    <View style={{ flex: 1, padding: 15 }}>
      <Text
        style={{
          fontSize: 22,
          fontWeight: "bold",
          textAlign: "center",
          marginBottom: 10,
        }}
      >
        📂 Saved Entries
      </Text>

      {/* FILTER BAR */}
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 10 }}>
        <TouchableOpacity
          style={styles.filterBtn}
          onPress={() => setFarmModal(true)}
        >
          <Text>Farm: {farmFilter}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.filterBtn}
          onPress={() => setCropModal(true)}
        >
          <Text>Crop: {cropFilter}</Text>
        </TouchableOpacity>
      </View>


      {/* LIST */}
      <FlatList
        data={entries}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View
            style={{
              marginBottom: 10,
              padding: 15,
              backgroundColor: "#f2f2f2",
              borderRadius: 10,
            }}
          >
            <Text>Farm: {item.farm}</Text>
            <Text>Crop: {item.crop}</Text>
            <Text>Type: {item.type}</Text>
            <Text>Value: {item.value}</Text>

            <Text style={{ fontSize: 12, color: "gray" }}>
              {new Date(item.date).toLocaleDateString()}
            </Text>

            {/* ACTIONS */}
            <View style={{ flexDirection: "row", marginTop: 8 }}>
              <TouchableOpacity>
                <Text style={{ color: "blue", marginRight: 15 }}>
                  Edit
                </Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => deleteEntry(item.id)}>
                <Text style={{ color: "red" }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}
