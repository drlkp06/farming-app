
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { dbPromise } from "../db/database";


export default function CropScreen() {
  const { farmId, cropId } = useLocalSearchParams<{
    farmId: string;
    cropId: string;
  }>();

  const [showForm, setShowForm] = useState(false);
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const [type, setType] = useState("harvest");
  type Entry = {
  id: number;
  type: string;
  value: number | null;
  note: string | null;
  date: string;
};
const [entries, setEntries] = useState<Entry[]>([]);
const [filter, setFilter] = useState<"today" | "all">("today");
useEffect(() => {
  loadEntries();
}, [filter]);
const [todayHarvest, setTodayHarvest] = useState(0);
const [todayExpense, setTodayExpense] = useState(0);
const [todayNet, setTodayNet] = useState(0);
const [allHarvest, setAllHarvest] = useState(0);
const [allExpense, setAllExpense] = useState(0);
const [allNet, setAllNet] = useState(0);
const todayLocal = new Date().toLocaleDateString("en-CA"); 
// gives: 2025-12-19



  // ✅ SAVE FUNCTION (component ke andar)
  
  async function saveEntry() {
    try {
      if (!value) {
        Alert.alert("Value required");
        return;
      }

      const db = await dbPromise;
await loadTodayTotals();

      await db.runAsync(
        `
        INSERT INTO entries (farmId, cropId, type, value, note, date)
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
          Number(farmId),
          Number(cropId),
          type,
          Number(value),
          note,
          new Date().toISOString(),todayLocal
        ]
      );

      Alert.alert("Saved successfully");
await loadEntries();

      // ✅ reset form AFTER save
      setValue("");
      setNote("");
      setShowForm(false);
    } catch (e) {
      console.error(e);
      Alert.alert("Save failed");
    }
  }
  
  async function loadEntries() {
  const db = await dbPromise;

  let query = `
    SELECT id, type, value, note, date
    FROM entries
    WHERE farmId = ? AND cropId = ?
  `;

  const params: any[] = [Number(farmId), Number(cropId)];

  if (filter === "today") {
    query += " AND date(date) = date('now')";
  }

  query += " ORDER BY date DESC";

  const rows = await db.getAllAsync(query, params);
  setEntries(rows as Entry[]);
}

async function loadAllSummary() {
  const db = await dbPromise;

  const rows = await db.getAllAsync(
    `
    SELECT type, SUM(value) as total
    FROM entries
    WHERE farmId = ? AND cropId = ?
    GROUP BY type
    `,
    [Number(farmId), Number(cropId)]
  );

  let harvest = 0;
  let expense = 0;

  (rows as any[]).forEach(r => {
    if (r.type === "harvest") harvest = r.total ?? 0;
    if (r.type === "expense") expense = r.total ?? 0;
  });

  setAllHarvest(harvest);
  setAllExpense(expense);
  setAllNet(harvest - expense);
}

function getTypeStyle(type: string) {
  switch (type) {
    case "harvest":
      return { color: "#2e7d32", icon: "🌾" };
    case "expense":
      return { color: "#c62828", icon: "💰" };
    case "spray":
      return { color: "#1565c0", icon: "🧪" };
    case "fertigation":
      return { color: "#6a1b9a", icon: "💧" };
    default:
      return { color: "#424242", icon: "📄" };
  }
}
async function loadTodayTotals() {
  const db = await dbPromise;

  const h = await db.getFirstAsync(
    `
    SELECT SUM(value) as total
    FROM entries
    WHERE farmId = ? AND cropId = ?
      AND type = 'harvest'
      AND date(date) = date('now','localtime')
    `,
    [Number(farmId), Number(cropId)]
  );

  const e = await db.getFirstAsync(
    `
    SELECT SUM(value) as total
    FROM entries
    WHERE farmId = ? AND cropId = ?
      AND type = 'expense'
      AND date(date) = date('now','localtime')
    `,
    [Number(farmId), Number(cropId)]
  );

  const harvest = Number((h as any)?.total ?? 0);
  const expense = Number((e as any)?.total ?? 0);

  setTodayHarvest(harvest);
  setTodayExpense(expense);
  setTodayNet(harvest - expense);
}


useEffect(() => {
  if (filter === "today") {
    loadTodayTotals();
  }
}, [filter, farmId, cropId, entries]);



  // ✅ JSX MUST be inside return
  return (
    <View style={{ padding: 16 }}>
      <Text style={{ fontSize: 22, fontWeight: "bold" }}>
        🌱 Crop Entries
      </Text>

      <Text style={{ marginTop: 4 }}>Farm ID: {farmId}</Text>
      <Text>Crop ID: {cropId}</Text>

      {/* ADD ENTRY BUTTON */}
      <TouchableOpacity
        style={{
          marginTop: 20,
          padding: 12,
          backgroundColor: "#2e7d32",
          borderRadius: 8
        }}
        onPress={() => setShowForm(!showForm)}
      >
        <Text style={{ color: "white", textAlign: "center" }}>
          ➕ Add Entry
        </Text>
      </TouchableOpacity>

      {/* ENTRY FORM */}
      {showForm && (
        <View
          style={{
            marginTop: 20,
            padding: 12,
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 8
          }}
        >
          <Text style={{ fontWeight: "bold" }}>New Entry</Text>

          <TextInput
            placeholder="Value (kg / ₹)"
            value={value}
            onChangeText={setValue}
            keyboardType="numeric"
            style={{
              borderWidth: 1,
              borderColor: "#ccc",
              marginTop: 10,
              padding: 8,
              borderRadius: 6
            }}
          />

          <TextInput
            placeholder="Note"
            value={note}
            onChangeText={setNote}
            style={{
              borderWidth: 1,
              borderColor: "#ccc",
              marginTop: 10,
              padding: 8,
              borderRadius: 6
            }}
            
          />
          {/* ENTRY TYPE SELECTOR */}

<View style={{ marginTop: 12 }}>
  <Text style={{ fontWeight: "bold", marginBottom: 6 }}>
    Entry Type
  </Text>

  <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
    {["harvest", "expense", "spray", "fertigation"].map(t => (
      <TouchableOpacity
        key={t}
        onPress={() => setType(t)}
        style={{
          paddingVertical: 6,
          paddingHorizontal: 12,
          marginRight: 8,
          marginBottom: 8,
          borderRadius: 20,
          backgroundColor:
            type === t ? "#c8e6c9" : "#eeeeee"
        }}
      >
        <Text style={{ fontWeight: "bold" }}>
          {t === "harvest" && "🌾 HARVEST"}
          {t === "expense" && "💰 EXPENSE"}
          {t === "spray" && "🧪 SPRAY"}
          {t === "fertigation" && "💧 FERTIGATION"}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
</View>
 {/* SAVE BUTTON */}
          <TouchableOpacity
            onPress={saveEntry}
            style={{
              marginTop: 12,
              padding: 10,
              backgroundColor: "#1976d2",
              borderRadius: 6
            }}
          >
            <Text style={{ color: "white", textAlign: "center" }}>
              Save Entry
            </Text>
          </TouchableOpacity>
        </View>
      )}
{/* FILTER BUTTONS */}
<View
  style={{
    flexDirection: "row",
    marginTop: 16,
    marginBottom: 12,
    alignItems: "center"
  }}
>
  <TouchableOpacity
    onPress={() => setFilter("today")}
    style={{
      padding: 8,
      marginRight: 8,
      borderRadius: 6,
      backgroundColor: filter === "today" ? "#c8e6c9" : "#eee"
    }}
  >
   

    <Text>Today</Text>
  </TouchableOpacity>

  <TouchableOpacity
    onPress={() => setFilter("all")}
    style={{
      padding: 8,
      borderRadius: 6,
      backgroundColor: filter === "all" ? "#c8e6c9" : "#eee"
    }}
  >
    <Text>All</Text>
  </TouchableOpacity>
</View>
 
{/* TODAY SUMMARY CARDS */}
{filter === "today" && (
  <View style={{ marginTop: 12, marginBottom: 12 }}>
    <View style={{ flexDirection: "row", marginBottom: 8 }}>
      <View
        style={{
          flex: 1,
          padding: 12,
          marginRight: 8,
          backgroundColor: "#e8f5e9",
          borderRadius: 8
        }}
      >
        <Text style={{ fontWeight: "bold", color: "#2e7d32" }}>
          🌾 Harvest Today
        </Text>
        <Text style={{ fontSize: 18 }}>
          {todayHarvest}
        </Text>
      </View>

      <View
        style={{
          flex: 1,
          padding: 12,
          backgroundColor: "#ffebee",
          borderRadius: 8
        }}
      >
        <Text style={{ fontWeight: "bold", color: "#c62828" }}>
          💰 Expense Today
        </Text>
        <Text style={{ fontSize: 18 }}>
          {todayExpense}
        </Text>
      </View>
    </View>

    <View
      style={{
        padding: 12,
        backgroundColor: todayNet >= 0 ? "#e3f2fd" : "#fce4ec",
        borderRadius: 8
      }}
    >
      <Text style={{ fontWeight: "bold" }}>
        ➖ NET Today
      </Text>
      <Text
        style={{
          fontSize: 20,
          fontWeight: "bold",
          color: todayNet >= 0 ? "#1565c0" : "#c62828"
        }}
      >
        {todayNet}
      </Text>
    </View>
  </View>
)}
{/* ALL SUMMARY CARDS */}
{filter === "all" && (
  <View style={{ marginTop: 12, marginBottom: 12 }}>
    <View style={{ flexDirection: "row", marginBottom: 8 }}>
      <View
        style={{
          flex: 1,
          padding: 12,
          marginRight: 8,
          backgroundColor: "#e8f5e9",
          borderRadius: 8
        }}
      >
        <Text style={{ fontWeight: "bold", color: "#2e7d32" }}>
          🌾 Total Harvest
        </Text>
        <Text style={{ fontSize: 18 }}>{allHarvest}</Text>
      </View>

      <View
        style={{
          flex: 1,
          padding: 12,
          backgroundColor: "#ffebee",
          borderRadius: 8
        }}
      >
        <Text style={{ fontWeight: "bold", color: "#c62828" }}>
          💰 Total Expense
        </Text>
        <Text style={{ fontSize: 18 }}>{allExpense}</Text>
      </View>
    </View>

    <View
      style={{
        padding: 12,
        backgroundColor: allNet >= 0 ? "#e3f2fd" : "#fce4ec",
        borderRadius: 8
      }}
    >
      <Text style={{ fontWeight: "bold" }}>➖ NET (All)</Text>
      <Text
        style={{
          fontSize: 20,
          fontWeight: "bold",
          color: allNet >= 0 ? "#1565c0" : "#c62828"
        }}
      >
        {allNet}
      </Text>
    </View>
  </View>
)}

{/* ENTRIES TITLE */}
<Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 8 }}>
  📋 Entries
</Text>

{/* ENTRIES LIST */}
{entries.length === 0 && (
  <Text style={{ marginTop: 8, color: "#777" }}>
    No entries yet
  </Text>
)}

{entries.map((e) => {
  const meta = getTypeStyle(e.type);

  return (
    <View
      key={e.id}
      style={{
        marginTop: 8,
        padding: 10,
        borderWidth: 1,
        borderColor: meta.color,
        borderRadius: 6
      }}
    >
      <Text style={{ color: meta.color, fontWeight: "bold" }}>
        {meta.icon} {e.type.toUpperCase()}
      </Text>

      <Text>Value: {e.value ?? "-"}</Text>

      {e.note ? <Text>Note: {e.note}</Text> : null}

      <Text style={{ color: "#777", fontSize: 12 }}>
        {new Date(e.date).toLocaleString()}
      </Text>
    </View>
  );
})}
          

         
    </View>
  );
}



