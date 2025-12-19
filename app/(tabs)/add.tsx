import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { useFarm } from "../context/FarmContext";
import { insertEntry } from "../db/database";
const [date, setDate] = useState(new Date());
const [showPicker, setShowPicker] = useState(false);


export default function Add() {
  const { farm, crop } = useFarm();
  const [type, setType] = useState("");
  const [value, setValue] = useState("");

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: "bold", textAlign: "center" }}>
        ➕ Daily Entry
      </Text>

      <Text style={{ marginTop: 10, textAlign: "center" }}>
        Farm: {farm || "Not Selected"} | Crop: {crop || "Not Selected"}
      </Text>

      <Text style={{ marginTop: 25, fontSize: 18 }}>Entry Type</Text>

      {["Harvest", "Expense", "Sale"].map((t) => (
        <TouchableOpacity
          key={t}
          onPress={() => setType(t)}
          style={{
            marginTop: 10,
            padding: 15,
            backgroundColor: type === t ? "#4CAF50" : "#ddd",
            borderRadius: 10,
          }}
        >
          <Text style={{ textAlign: "center", fontSize: 16 }}>{t}</Text>
        </TouchableOpacity>
      ))}

      {type !== "" && (
        <>
          <Text style={{ marginTop: 20, fontSize: 18 }}>
            {type === "Harvest" ? "Quantity (kg / bags)" : "Amount (₹)"}
          </Text>

          <TextInput
            value={value}
            onChangeText={setValue}
            keyboardType="numeric"
            placeholder="Enter value"
            style={{
              marginTop: 10,
              borderWidth: 1,
              borderRadius: 8,
              padding: 10,
              fontSize: 16,
            }}
          />
        </>
      )}

<Text style={{ marginTop: 20, fontSize: 16 }}>
  Entry Date
</Text>

<TouchableOpacity
  onPress={() => setShowPicker(true)}
  style={{
    marginTop: 8,
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
  }}
>
  <Text style={{ textAlign: "center", fontSize: 16 }}>
    📅 {date.toDateString()}
  </Text>
</TouchableOpacity>

{showPicker && (
  <DateTimePicker
    value={date}
    mode="date"
    display="default"
    onChange={(event, selectedDate) => {
      setShowPicker(false);
      if (selectedDate) {
        setDate(selectedDate);
      }
    }}
  />
)}


      {type && value && (
        <TouchableOpacity
          onPress={async () => {
            if (!farm || !crop) {
              alert("Please select Farm & Crop first");
              return;
            }

            try {
              await insertEntry(
                farm,
                crop,
                type,
                value,
                date.toISOString()

              );
              alert("Entry Saved Permanently ✅");
              setType("");
              setValue("");
            } catch (e) {
              console.error(e);
              alert("Save failed ❌");
            }
          }}
          style={{
            marginTop: 30,
            padding: 15,
            backgroundColor: "#2196F3",
            borderRadius: 10,
          }}
        >
          <Text style={{ textAlign: "center", fontSize: 16, color: "#fff" }}>
            Save Entry
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
