import { Action } from "@/features/workouts/components/WorkoutUI";

export function Button({ title, onPress, disabled = false }: { title: string; onPress?: () => void; disabled?: boolean }) {
  return <Action title={title} onPress={() => onPress?.()} disabled={disabled} />;
}
