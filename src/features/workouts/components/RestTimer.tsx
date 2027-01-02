import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

import { remainingRestMs, type getRestTimer } from "../repositories/rest-timer.repository";
import { formatDuration } from "../services/workout.metrics";
import { Action } from "./WorkoutUI";

export function RestTimer({ timer, duration, start, toggle, clear }: {
  timer: ReturnType<typeof getRestTimer>; duration: number;
  start: () => void; toggle: () => void; clear: () => void;
}) {
  const { ui } = useWorkoutUI();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!timer?.endsAt) return;
    const end = timer.endsAt;
    setNow(Date.now());
    const interval = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= end) clearInterval(interval);
    }, 500);
    return () => clearInterval(interval);
  }, [timer?.endsAt]);
  const remaining = timer ? remainingRestMs(timer, now) : 0;
  return <View style={{ gap: 6, paddingBottom: 8 }}>
    <Text style={ui.subtitle}>Rest timer</Text>
    {timer && <Text accessibilityLabel={remaining ? `${Math.ceil(remaining / 1000)} seconds remaining` : "Rest complete"}
      style={ui.text}>{remaining ? formatDuration(Math.ceil(remaining / 1000)) : "Rest complete"}
      {remaining > 0 && timer.endsAt === null ? " · Paused" : ""}</Text>}
    <View style={[ui.row, { flexWrap: "wrap" }]}>
      <Action title={timer ? "Reset" : `Start ${duration}s rest`} secondary onPress={start} />
      {timer && remaining > 0 && <Action secondary title={timer.endsAt === null ? "Resume" : "Pause"} onPress={toggle} />}
      {timer && <Action secondary title="Dismiss" onPress={clear} />}
    </View>
  </View>;
}
