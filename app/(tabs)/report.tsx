import * as SQLite from "expo-sqlite";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { useFarm } from "../context/FarmContext";

export default function Report() {
  const { farm, crop } = useFarm();
  const [harvest, setHarvest] = useState(0);
  const [expense, setExpense] = useState(0);
  const [sale, setSale] = useState(0);

  useEffect(() => {
    loadReport();
  }, [farm, crop]);

  const loadReport = async () => {
    if (!farm || !crop) return;

    const db = await SQLite.openDatabaseAsync("farming.db");

    const today = new Date().toISOString().slice(0, 10);

    const h = await db.getFirstAsync<any>(
      `SELECT SUM(value) as total FROM entries
       WHERE type='Harvest' AND farm=? AND crop=? AND date LIKE ?`,
      [farm, crop, `${today}%`]
    );

    const e = await db.getFirstAsync<any>(
      `SELECT SUM(value) as total FROM entries
       WHERE type='Expense' AND farm=? AND crop=? AND date LIKE ?`,
      [farm, crop, `${today}%`]
    );

    const s = await db.getFirstAsync<any>(
      `SELECT SUM(value) as total FROM entries
       WHERE type='Sale' AND farm=? AND crop=? AND date LIKE ?`,
      [farm, crop, `${today}%`]
    );

    setHarvest(Number(h?.total || 0));
    setExpense(Number(e?.total || 0));
    setSale(Number(s?.total || 0));
  };

  const profit = sale - expense;

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: "bold", textAlign: "center" }}>
        📊 Today Report
      </Text>

      <Text style={{ textAlign: "center", marginTop: 10 }}>
        {farm} – {crop}
      </Text>

      <View style={{ marginTop: 30 }}>
        <Text style={{ fontSize: 18 }}>🥒 Harvest: {harvest}</Text>
        <Text style={{ fontSize: 18, marginTop: 10 }}>
          💸 Expense: ₹{expense}
        </Text>
        <Text style={{ fontSize: 18, marginTop: 10 }}>
          💰 Sale: ₹{sale}
        </Text>
        <Text
          style={{
            fontSize: 20,
            marginTop: 20,
            color: profit >= 0 ? "green" : "red",
          }}
        >
          📈 Profit: ₹{profit}
        </Text>
      </View>
    </View>
  );
}
