import { Pressable, Text, View } from "react-native";

import {
  getMeasurementLabel,
  MEASUREMENT_TYPES,
  MeasurementType,
} from "@/constants/measurements";

export function MeasurementTypeSelector({
  value,
  onChange,
}: {
  value: MeasurementType;
  onChange: (type: MeasurementType) => void;
}) {
  return (
    <View className="flex-column gap-4 bg-surface border-r border-r-bg">
      {MEASUREMENT_TYPES.map((type) => {
        const active = type === value;
        return (
          <Pressable
            key={type}
            onPress={() => onChange(type)}
            className={`flex-1 py-1 rounded-lg w-full`}
          >
            <View
              className={`border-b pb-2 w-full justify-center items-start pl-1 pr-4 ${active ? "border-b-primary" : "border-b-surface"}`}
            >
              <Text
                className={`text-center font-semibold text-[12px] ${
                  active ? "text-text" : "text-muted"
                }`}
              >
                {getMeasurementLabel(type)}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
