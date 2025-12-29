import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Home() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🌱 Farm Control Center</Text>

      <View style={styles.grid}>
        <Btn label="🌾 Harvest" onPress={() => router.push("/flows/harvest/selectFarm")} />
        <Btn label="💰 Expense" onPress={() => router.push("/flows/expense")} />
        <Btn label="📦 Inventory" onPress={() => router.push("/flows/inventory")} />
        <Btn label="🧪 Fertilizer" onPress={() => router.push("/flows/fertilizer")} />
        <Btn label="🚜 Labour" onPress={() => router.push("/flows/labour")} />
        <Btn label="📊 Reports" onPress={() => router.push("/report")} />
      </View>
    </View>
  );
}

function Btn({ label, onPress }: any) {
  return (
    <TouchableOpacity style={styles.btn} onPress={onPress}>
      <Text style={styles.btnText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  btn: {
    width: "48%",
    padding: 20,
    backgroundColor: "#e8f5e9",
    borderRadius: 10,
    marginBottom: 15,
    alignItems: "center",
  },
  btnText: { fontSize: 16, fontWeight: "600" },
});
