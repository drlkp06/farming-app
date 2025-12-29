import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { dbPromise } from "../../db/database";

export default function AddHarvestEntry() {
  const BAG_WEIGHT = 15; // 1 bag = 15 kg
  const [saleMode, setSaleMode] = useState<"fix" | "mandi">("fix");
  const router = useRouter();
  const { farmId, farmName, cropId, cropName } = useLocalSearchParams<{
    farmId: string;
    cropId: string;
    farmName: string;
    cropName: string;
  }>();

  // ---------------- STATE ----------------
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [showPicker, setShowPicker] = useState(false);

  const [bags, setBags] = useState("");
  const [loose, setLoose] = useState("");
  const [rate, setRate] = useState<string>("");
  const [note, setNote] = useState("");

  // ---------------- CALCULATIONS ----------------
  const bagCount = Number(bags || 0);
  const looseKg = Number(loose || 0);
  const rateKg = Number(rate || 0);

  const quantity = useMemo(() => {
    return bagCount * BAG_WEIGHT + looseKg;
  }, [bagCount, looseKg]);
  const finalWeight = bagCount * BAG_WEIGHT + looseKg;
  
const rateNumber = Number(rateKg || 0);

const amount = useMemo(() => {
  return finalWeight * rateNumber;
}, [finalWeight, rateNumber]);


  // ---------------- SAVE ----------------
 const handleSave = async () => {
  if (finalWeight <= 0) {
    alert("Bags / Loose weight required");
    return;
  }
if (saleMode === "fix") {
  if (rateNumber <= 0) {
    alert("Rate required for Fix Rate sale");
    return;
  }
}

  const db = await dbPromise;

  // ===============================
  // 1️⃣ FIX RATE FLOW
  // ===============================
  if (saleMode === "fix") {
    if (!rateKg || rateKg <= 0) {
      alert("Rate required for Fix Rate sale");
      return;
    }

    await db.runAsync(
      `INSERT INTO entries
       (farmId, cropId, type, quantity, rate, value, note, date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        farmId,
        cropId,
        "harvest",
        finalWeight,
        rateKg,
        amount,
        note ?? "",
        date,
      ] as any[]
    );

    alert("✅ Fix rate harvest saved");
    router.replace("/history");
    return;
  }

  // ===============================
  // 2️⃣ MANDI / COMPLETE SALE FLOW
  // ===============================
  if (saleMode === "mandi") {
    const result = await db.runAsync(
      `INSERT INTO harvests
       (farmId, cropId, quantity, date, status)
       VALUES (?, ?, ?, ?, ?)`,
      [farmId, cropId, finalWeight, date, "harvested"]
    );

    const harvestId = result.lastInsertRowId;

    if (!harvestId) {
      alert("Harvest save failed");
      return;
    }

    router.push({
      pathname: "/flows/sales/completeSale",
      params: {
        harvestId,
        quantity: finalWeight,
      },
    });

    return;
  }
};

  // ---------------- UI ----------------
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>🌾 Add Harvest Entry</Text>
        <Text style={styles.headerSub}>Farm: {farmName}</Text>
        <Text style={styles.headerSub}>Crop: {cropName}</Text>
      </View>

      {/* Date Picker */}
      {showPicker && (
        <DateTimePicker
          value={new Date(date)}
          mode="date"
          display="calendar"
          onChange={(event, selectedDate) => {
            setShowPicker(false);
            if (event.type === "set" && selectedDate) {
              setDate(selectedDate.toISOString().split("T")[0]);
            }
          }}
        />
      )}

      {/* Date */}
      <View style={styles.section}>
        <Text style={styles.label}>Date</Text>
        <TouchableOpacity onPress={() => setShowPicker(true)}>
          <TextInput
            style={styles.input}
            value={date}
            editable={false}
          />
        </TouchableOpacity>
      </View>

      {/* Bags */}
      <View style={styles.section}>
        <Text style={styles.label}>Bags (1 bag = 15 kg)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={bags}
          onChangeText={setBags}
        />
      </View>

      {/* Loose */}
      <View style={styles.section}>
        <Text style={styles.label}>Loose (kg)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={loose}
          onChangeText={setLoose}
        />
      </View>

      {/* Weight */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryText}>
          ⚖ Quantity: <Text style={styles.bold}>{quantity} kg</Text>
        </Text>
      </View>

<View style={styles.section}>
  <Text style={styles.label}>Sale Type</Text>

  {/* FIX RATE */}
  <TouchableOpacity
    style={styles.radioRow}
    onPress={() => setSaleMode("fix")}
  >
    <View style={styles.radioOuter}>
      {saleMode === "fix" && <View style={styles.radioInner} />}
    </View>
    <Text>Fix Rate (₹/kg)</Text>
  </TouchableOpacity>

  {/* MANDI */}
  <TouchableOpacity
    style={styles.radioRow}
    onPress={() => setSaleMode("mandi")}
  >
    <View style={styles.radioOuter}>
      {saleMode === "mandi" && <View style={styles.radioInner} />}
    </View>
    <Text>Mandi / Final Amount later</Text>
  </TouchableOpacity>
</View>


      {saleMode === "fix" && (
  <>
    {/* Rate Input */}
    <Text style={styles.label}>Rate (₹ / kg)</Text>
    <TextInput
      value={rate}
      onChangeText={setRate}
      keyboardType="numeric"
      style={styles.input}
    />

    {/* Amount */}
    <View style={styles.amountCard}>
      <Text>💰 Amount: ₹ {amount}</Text>
    </View>
  </>
)}


      {/* Note */}
      <View style={styles.section}>
        <Text style={styles.label}>Note</Text>
        <TextInput
          style={[styles.input, { height: 80 }]}
          multiline
          value={note}
          onChangeText={setNote}
        />
      </View>

      {/* Save */}
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveText}>💾 Save Harvest Entry</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ---------------- STYLES ----------------
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8F5", padding: 16 },
  headerCard: {
    backgroundColor: "#E8F5E9",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#1B5E20" },
  headerSub: { fontSize: 13, color: "#444" },
  section: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: "600", marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#DDD",
  },
  summaryCard: {
    backgroundColor: "#E3F2FD",
    borderRadius: 14,
    padding: 14,
    marginVertical: 12,
  },
  summaryText: { fontSize: 15, color: "#0D47A1" },
  bold: { fontWeight: "700" },
  amountCard: {
    backgroundColor: "#E8F5E9",
    borderRadius: 16,
    padding: 16,
    marginVertical: 14,
  },
  amountText: { fontSize: 16, color: "#1B5E20" },
  amountBold: { fontWeight: "800", fontSize: 18 },
  saveBtn: {
    backgroundColor: "#2E7D32",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 20,
  },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  radioRow: {
  flexDirection: "row",
  alignItems: "center",
  marginVertical: 6,
},

radioOuter: {
  width: 20,
  height: 20,
  borderRadius: 10,
  borderWidth: 2,
  borderColor: "#2E7D32",
  justifyContent: "center",
  alignItems: "center",
  marginRight: 10,
},

radioInner: {
  width: 10,
  height: 10,
  borderRadius: 5,
  backgroundColor: "#2E7D32",
},

});

