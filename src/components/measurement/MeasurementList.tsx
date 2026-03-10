import { FlatList } from "react-native";

import { Measurement } from "@/db/models";

import MeasurementItem from "./MeasurementItem";

export default function MeasurementList({
  measurements,
  handleEditClick,
}: {
  measurements: Measurement[];
  handleEditClick: (id: number) => void;
}) {
  return (
    <FlatList
      contentContainerStyle={{ padding: 16 }}
      data={measurements}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <MeasurementItem measurement={item} handleEditClick={handleEditClick} />
      )}
    />
  );
}
