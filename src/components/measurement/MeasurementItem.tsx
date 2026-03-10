import { Pressable, View } from "react-native";

import { MEASUREMENT_UNIT_MAP } from "@/constants/measurements";
import { Measurement } from "@/db/models";
import { formatDate, formatTime } from "@/utils/dates";

import { Text } from "../ui/Text";

type MeasurementItemProps = {
  measurement: Measurement;
  handleEditClick: (id: number) => void;
};

export default function MeasurementItem({
  measurement: { value, measuredAt, type, id },
  handleEditClick,
}: MeasurementItemProps) {
  return (
    <Pressable onPress={() => handleEditClick(id)}>
      <View className="bg-surface rounded-xl px-6 py-4 mb-3">
        <View className="flex-row justify-between items-center">
          <Text className="text-text text-lg font-semibold capitalize">
            {type}
          </Text>

          <Text className="text-text text-lg">
            {value} {MEASUREMENT_UNIT_MAP[type]}
          </Text>
        </View>

        <Text className="text-muted text-sm mt-1">
          {formatDate(measuredAt)}
          {"  "}
          <Text className="text-[10px] text-muted">AT</Text>
          {"  "}
          {formatTime(measuredAt)}
        </Text>
      </View>
    </Pressable>
  );
}
