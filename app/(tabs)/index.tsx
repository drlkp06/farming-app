
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { dbPromise } from "../db/database";

type Farm = {
  id: number;
  name: string;
  soilType: string | null;
};

export default function Home() {
  const [farms, setFarms] = useState<Farm[]>([]);
const router = useRouter();

  useEffect(() => {
    loadFarms();
  }, []);

  async function loadFarms() {
    const db = await dbPromise;
    const rows = await db.getAllAsync(
      "SELECT * FROM farms WHERE active = 1"
    );
    setFarms(rows as Farm[]);
  }

  return (
    <View style={{ padding: 16 }}>
      <Text style={{ fontSize: 22, fontWeight: "bold" }}>
        🌾 Farms
      </Text>

      {farms.map(farm => (
  <TouchableOpacity
    key={farm.id}
    style={{
      padding: 12,
      marginTop: 10,
      backgroundColor: "#e8f5e9",
      borderRadius: 8
    }}
    onPress={() =>
      router.push({
        pathname: "/(tabs)/farm",
        params: { farmId: farm.id }
      })
    }
        >
          <Text style={{ fontSize: 18 }}>{farm.name}</Text>
          <Text style={{ color: "#555" }}>
            Soil: {farm.soilType || "-"}
          </Text>
        </TouchableOpacity>

      ))}
    </View>
  );
}