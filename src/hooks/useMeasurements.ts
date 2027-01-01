import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

import { type MeasurementFilter } from "@/constants/measurements";
import { type Measurement, type NewMeasurement } from "@/db/models";
import { createMeasurement, deleteMeasurement, getMeasurements, updateMeasurement } from "@/services/measurements.service";
import { getMeasurementSessions, getMeasurementSession, saveMeasurementSession, deleteMeasurementSession,
  type MeasurementSessionInput } from "@/services/measurement-sessions.service";
import { getCustomMeasurementTypes } from "@/services/custom-measurement-types.service";

export function useMeasurements() {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [sessions, setSessions] = useState<ReturnType<typeof getMeasurementSessions>>([]);
  const [customTypes, setCustomTypes] = useState<ReturnType<typeof getCustomMeasurementTypes>>([]);
  const [filter, setFilter] = useState<MeasurementFilter | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMeasurements = useCallback(() => {
    setLoading(true);
    try {
      setMeasurements(getMeasurements(filter));
      setSessions(getMeasurementSessions());
      setCustomTypes(getCustomMeasurementTypes());
      setError(null);
    } catch (cause) {
      setMeasurements([]);
      setSessions([]);
      setCustomTypes([]);
      setError(cause instanceof Error ? cause.message : "Could not load measurements.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useFocusEffect(loadMeasurements);

  async function addMeasurement(data: NewMeasurement) {
    createMeasurement(data);
    loadMeasurements();
  }

  async function editMeasurement(id: number, data: NewMeasurement) {
    updateMeasurement(id, data);
    loadMeasurements();
  }

  async function removeMeasurement(id: number) {
    deleteMeasurement(id);
    loadMeasurements();
  }

  function openSession(id: string) {
    try { const session = getMeasurementSession(id); setError(null); return session; }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load session."); return null; }
  }

  async function saveSession(data: MeasurementSessionInput, id?: string) {
    saveMeasurementSession(data, id);
    loadMeasurements();
  }

  async function removeSession(id: string) {
    deleteMeasurementSession(id);
    loadMeasurements();
  }

  return { measurements, sessions, customTypes, loading, error, filter, setFilter, addMeasurement, editMeasurement,
    removeMeasurement, openSession, saveSession, removeSession, reload: loadMeasurements };
}
