import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { dbPromise } from "../db/database";


type Crop = {
  id: number;
  name: string;
  code: string;
};

export default function FarmScreen() {
  // ✅ farmId MUST be here (top)
  const { farmId } = useLocalSearchParams<{ farmId: string }>();
  const router = useRouter();

  const [assignedCrops, setAssignedCrops] = useState<Crop[]>([]);
  const [allCrops, setAllCrops] = useState<Crop[]>([]);

  useEffect(() => {
    loadAssignedCrops();
    loadAllCrops();
  }, []);

  // ✅ FIRST: loadAssignedCrops
  async function loadAssignedCrops() {
    const db = await dbPromise;
    const rows = await db.getAllAsync(
      `
      SELECT c.id, c.name, c.code
      FROM crops c
      JOIN farm_crops fc ON fc.cropId = c.id
      WHERE fc.farmId = ?
        AND c.active = 1
      `,
      [Number(farmId)]
    );
    setAssignedCrops(rows as Crop[]);
  }

  // ✅ SECOND: loadAllCrops
  async function loadAllCrops() {
    const db = await dbPromise;
    const rows = await db.getAllAsync(
      "SELECT id, name, code FROM crops WHERE active = 1"
    );
    setAllCrops(rows as Crop[]);
  }

  // ✅ THIRD: assignCrop
  async function assignCrop(cropId: number) {
    const db = await dbPromise;

    const exists = await db.getFirstAsync(
      "SELECT 1 FROM farm_crops WHERE farmId = ? AND cropId = ?",
      [Number(farmId), cropId]
    );

    if (exists) return;

    await db.runAsync(
      "INSERT INTO farm_crops (farmId, cropId) VALUES (?, ?)",
      [Number(farmId), cropId]
    );

    loadAssignedCrops();
  }

  // ✅ FOURTH: removeCrop (NOW farmId & loadAssignedCrops visible)
  async function removeCrop(cropId: number) {
    const db = await dbPromise;

    await db.runAsync(
      "DELETE FROM farm_crops WHERE farmId = ? AND cropId = ?",
      [Number(farmId), cropId]
    );

    loadAssignedCrops();
  }

  return (
    <View style={{ padding: 16 }}>
      <Text style={{ fontSize: 22, fontWeight: "bold" }}>
        🌱 Crops in this Farm
      </Text>

      {assignedCrops.length === 0 && (
        <Text style={{ marginTop: 10, color: "#777" }}>
          No crops added yet
        </Text>
      )}

      {assignedCrops.map(crop => (
       <TouchableOpacity
  key={crop.id}
  style={{
    padding: 12,
    marginTop: 10,
    backgroundColor: "#eef7ee",
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  }}
  onPress={() =>
    router.push({
      pathname: "/crop",
      params: { farmId, cropId: crop.id }
    })
  }
>

          <Text style={{ fontSize: 16 }}>
            {crop.name} ({crop.code})
          </Text>

          <TouchableOpacity onPress={() => removeCrop(crop.id)}>
            <Text style={{ color: "red" }}>Remove</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      ))}

      <Text
        style={{
          fontSize: 18,
          fontWeight: "bold",
          marginTop: 24
        }}
      >
        ➕ Add Crop
      </Text>

      {allCrops.map(crop => (
        <TouchableOpacity
          key={crop.id}
          onPress={() => assignCrop(crop.id)}
          style={{
            padding: 12,
            marginTop: 8,
            backgroundColor: "#e3f2fd",
            borderRadius: 8
          }}
        >
          <Text>
            {crop.name} ({crop.code})
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

