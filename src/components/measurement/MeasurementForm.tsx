import { PencilIcon } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { Button } from "@/components/ui/Button";
import {
  MEASUREMENT_UNIT_MAP,
  MeasurementType,
} from "@/constants/measurements";
import { Measurement } from "@/db/models";
import {
  MeasurementFormValues,
  measurementSchema,
} from "@/schemas/measurement.schema";
import { formatDate } from "@/utils/dates";

import { DateInput } from "../forms/DateInput";
import { MeasurementTypeSelector } from "./MeasurementTypeSelector";

export function MeasurementForm({
  onSubmit,
  selected,
}: {
  onSubmit: (data: MeasurementFormValues) => void;
  selected?: Measurement | null;
}) {
  const [type, setType] = useState<MeasurementType>(
    selected ? selected.type : "weight",
  );
  const [value, setValue] = useState(selected ? selected.value.toString() : "");
  const [date, setDate] = useState(selected?.measuredAt || new Date());
  const [error, setError] = useState<string | null>(null);

  function handleSave() {
    const parsed = measurementSchema.safeParse({
      type,
      value: Number(value),
      measuredAt: date,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setError(null);
    onSubmit(parsed.data);
    setValue("");
  }

  useEffect(() => {
    setType(selected ? selected.type : "weight");
    setValue(selected ? selected.value.toString() : "");
    setDate(selected?.measuredAt || new Date());
  }, [selected]);

  return (
    <View className="gap-4 h-max">
      <Text className="text-base font-semibold text-muted tracking-widest">
        Select Type And Enter Value ${selected?.id}
      </Text>
      <View className="gap-4 flex-row">
        <MeasurementTypeSelector value={type} onChange={setType} />

        <View className="gap-4 flex-column flex-1">
          <View className="gap-2">
            <Text className="text-muted text-[13px]">Value :</Text>

            <View className="flex-row items-center bg-bg border border-border rounded-md px-4 py-2">
              <TextInput
                value={value}
                onChangeText={setValue}
                keyboardType="numeric"
                placeholder="0"
                className="flex-1 text-text text-[20px] font-semibold focus-visible:outline-primary"
                placeholderTextColor="#555"
              />
              <Text className="text-muted ml-2 text-[14px]">
                {MEASUREMENT_UNIT_MAP[type]}
              </Text>
            </View>
            {error && <Text className="text-secondary ml-2">{error}</Text>}
          </View>

          <DateInput
            value={date}
            onChange={setDate}
            trigger={(onPress) => (
              <Pressable
                className="flex-row justify-between items-center bg-surface rounded-md px-2 py-4"
                onPress={onPress}
              >
                <View>
                  <Text className="text-muted text-[13px]">Measured on :</Text>
                  <Text className="text-text text-[16px] mt-1">
                    {formatDate(date)}
                  </Text>
                </View>

                <PencilIcon color={"#F8F8F8"} strokeWidth={1.5} size={16} />
              </Pressable>
            )}
          />

          <View className="mt-8">
            <Button title="Save Measurement" onPress={handleSave} />
          </View>
        </View>
      </View>
    </View>
  );
}
