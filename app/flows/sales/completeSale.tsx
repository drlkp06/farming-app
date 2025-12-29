import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { dbPromise } from "../../db/database";

export default function CompleteSale() {
  const router = useRouter();
  const { harvestId } = useLocalSearchParams<{ harvestId: string }>();

  const [saleDate, setSaleDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [netAmount, setNetAmount] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [buyerName, setBuyerName] = useState("");

  // 🔽 Load harvested quantity
  useEffect(() => {
    (async () => {
      const db = await dbPromise;
      const row = await db.getFirstAsync<{ quantity: number }>(
        "SELECT quantity FROM harvests WHERE id = ?",
        [harvestId]
      );
      setQuantity(row?.quantity || 0);
    })();
  }, [harvestId]);

  // 🔢 Avg Rate calculation
  const avgRate = useMemo(() => {
    const amt = Number(netAmount || 0);
    if (quantity <= 0) return 0;
    return +(amt / quantity).toFixed(2);
  }, [netAmount, quantity]);

  // 💾 Save Sale
  const handleSave = async () => {
    if (!netAmount || quantity <= 0) {
      alert("Amount ya quantity missing hai");
      return;
    }

    try {
      const db = await dbPromise;

      await db.runAsync(
        `INSERT INTO sales
        (harvestId, saleDate, netAmount, quantity, avgRate, buyerName)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          harvestId,
          saleDate,
          Number(netAmount),
          quantity,
          avgRate,
          buyerName || null,
        ]
      );

      await db.runAsync(
        `UPDATE harvests SET status = 'sold' WHERE id = ?`,
        [harvestId]
      );

      alert("✅ Sale completed");
      router.replace("/history");
    } catch (err) {
      console.error("SALE ERROR:", err);
      alert("❌ Sale save failed");
    }
  };

  // 🧾 UI
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🧾 Complete Sale</Text>
        <Text style={styles.sub}>Harvest ID: {harvestId}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Quantity (kg)</Text>
        <Text style={styles.value}>{quantity} kg</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Net Amount (₹)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={netAmount}
          onChangeText={setNetAmount}
          placeholder="Mandi slip amount"
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Average Rate</Text>
        <Text style={styles.value}>₹ {avgRate} / kg</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Buyer / Mandi (optional)</Text>
        <TextInput
          style={styles.input}
          value={buyerName}
          onChangeText={setBuyerName}
          placeholder="Govind / Udaipur mandi"
        />
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveText}>✅ Complete Sale</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ---------------- STYLES ----------------
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#F6F8F5" },
  header: { marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "700", color: "#1B5E20" },
  sub: { fontSize: 12, color: "#555" },
  section: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "600", marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#DDD",
  },
  card: {
    backgroundColor: "#E3F2FD",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  value: { fontSize: 16, fontWeight: "700", color: "#0D47A1" },
  saveBtn: {
    backgroundColor: "#2E7D32",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 20,
  },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
