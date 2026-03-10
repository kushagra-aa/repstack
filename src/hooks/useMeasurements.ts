import { useEffect, useState } from "react";

import { Measurement, NewMeasurement } from "@/db/models";
import {
  createMeasurement,
  getMeasurements,
  updateMeasurement,
} from "@/services/measurements.service";

export function useMeasurements() {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [selectedMeasurement, setSelectedMeasurement] =
    useState<Measurement | null>(null);
  const [loading, setLoading] = useState(true);

  function selectMeasurement(id: number) {
    if (!measurements || measurements.length <= 0) return;
    setSelectedMeasurement(measurements.find((m) => m.id === id) || null);
  }
  function deSelectMeasurement() {
    setSelectedMeasurement(null);
  }
  async function loadMeasurements() {
    setLoading(true);

    const data = await getMeasurements();

    setMeasurements(data);
    setLoading(false);
  }

  async function addMeasurement(data: NewMeasurement) {
    await createMeasurement(data);

    await loadMeasurements();
  }
  async function editMeasurement(id: number, data: NewMeasurement) {
    await updateMeasurement(id, data);

    await loadMeasurements();
  }

  useEffect(() => {
    loadMeasurements();
  }, []);

  return {
    measurements,
    loading,
    addMeasurement,
    editMeasurement,
    selectedMeasurement,
    selectMeasurement,
    deSelectMeasurement,
    reload: loadMeasurements,
  };
}
