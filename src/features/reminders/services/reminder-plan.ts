export const reminderMessage = "Training window open — ready when you are.";
export const reminderPrefix = "repstack-workout-reminder-";
export const reminderChannel = "workout-reminders";

// Day bits use JavaScript's Sunday = 0 through Saturday = 6.
export function reminderPlan(days: number, minutes: number) {
  return Array.from({ length: 7 }, (_, day) => day)
    .filter((day) => (days & (1 << day)) !== 0)
    .map((day) => ({
      id: `${reminderPrefix}${day}`,
      weekday: day + 1,
      hour: Math.floor(minutes / 60),
      minute: minutes % 60,
    }));
}
