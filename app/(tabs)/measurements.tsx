import { useState } from "react";
import { Button, Text, TextInput, View } from "react-native";

export default function MeasurementsScreen() {
  const [value, setValue] = useState("");
  const [entries, setEntries] = useState<number[]>([]);

  function addMeasurement() {
    const num = Number(value);
    if (isNaN(num)) return;

    setEntries((prev) => [...prev, num]);
    setValue("");
  }

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 24, marginBottom: 16 }}>Bodyweight</Text>

      <TextInput
        placeholder="Enter weight (kg)"
        value={value}
        onChangeText={setValue}
        keyboardType="numeric"
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 12,
          borderRadius: 8,
          marginBottom: 12,
        }}
      />

      <Button title="Add Measurement" onPress={addMeasurement} />

      <View style={{ marginTop: 24 }}>
        {entries.map((entry, idx) => (
          <Text key={idx}>• {entry} kg</Text>
        ))}
      </View>
    </View>
  );
}
