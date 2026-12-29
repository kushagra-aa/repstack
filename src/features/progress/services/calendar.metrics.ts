export function localDateKey(time: number) {
  const date = new Date(time);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export function calendarMonth(date: Date) {
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return {
    first,
    offset: (first.getDay() + 6) % 7,
    days: Array.from({ length: days }, (_, index) => new Date(first.getFullYear(), first.getMonth(), index + 1).getTime()),
  };
}

export function shiftMonth(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}
