import { useRef } from "react";
import { View } from "react-native";

import AddMeasurementFab from "@/components/measurement/AddMeasurementFab";
import { MeasurementForm } from "@/components/measurement/MeasurementForm";
import MeasurementList from "@/components/measurement/MeasurementList";
import Drawer, { DrawerRef } from "@/components/ui/Drawer";
import { NewMeasurement } from "@/db/models";
import { useMeasurements } from "@/hooks/useMeasurements";

export default function MeasurementsScreen() {
  const drawerRef = useRef<DrawerRef>(null);

  const {
    measurements,
    addMeasurement,
    editMeasurement,
    selectMeasurement,
    deSelectMeasurement,
    selectedMeasurement,
  } = useMeasurements();

  const handleEditClick = (id: number) => {
    selectMeasurement(id);
    drawerRef.current?.open();
  };
  const handleSubmit = (data: NewMeasurement) => {
    if (selectedMeasurement)
      return handleEditSubmit(selectedMeasurement.id, data);
    return handleAddSubmit(data);
  };
  const handleEditSubmit = (id: number, data: NewMeasurement) => {
    editMeasurement(id, data);
    deSelectMeasurement();
    drawerRef.current?.close();
  };
  const handleAddSubmit = (data: NewMeasurement) => {
    addMeasurement(data);
    drawerRef.current?.close();
  };

  return (
    <View className="flex-1">
      <MeasurementList
        measurements={measurements}
        handleEditClick={handleEditClick}
      />

      <AddMeasurementFab onPress={() => drawerRef.current?.open()} />

      <Drawer ref={drawerRef} title="Add Measurement">
        <MeasurementForm
          onSubmit={handleSubmit}
          selected={selectedMeasurement}
        />
      </Drawer>
    </View>
  );
}
