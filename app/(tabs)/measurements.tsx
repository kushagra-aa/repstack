import { useState } from "react";
import { TextInput } from "react-native";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Screen } from "@/components/ui/Screen";

export default function MeasurementsScreen() {
  const [value, setValue] = useState("");

  return (
    <Screen>
      <Heading>Bodyweight</Heading>

      <Card>
        <TextInput
          placeholder="Enter weight (kg)"
          placeholderTextColor="#A1A1A1"
          value={value}
          onChangeText={setValue}
          keyboardType="numeric"
          className="text-text border border-border rounded-lg px-4 py-3 mb-4"
        />

        <Button title="Add Measurement" />
      </Card>
    </Screen>
  );
}
