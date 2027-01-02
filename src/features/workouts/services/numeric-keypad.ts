export type NumericField = "weight" | "reps";

export function validNumericDraft(field: NumericField, value: string) {
  return field === "weight" ? /^\d{0,8}([.,]\d{0,3})?$/.test(value) : /^\d{0,6}$/.test(value);
}

export function applyNumericKey(field: NumericField, value: string, key: string, replace: boolean) {
  const current = replace ? "" : value;
  if (key === "backspace") return current.slice(0, -1);
  if (!/^[0-9.]$/.test(key) || (key === "." && field === "reps")) return value;
  const next = key === "." && !current ? "0." : current + key;
  return validNumericDraft(field, next) ? next : value;
}

export function stepNumericWeight(value: string, step: number) {
  const current = Number(value.replace(",", "."));
  if (!Number.isFinite(current) || current < 0) return value;
  const next = Number((current + step).toFixed(3)).toString();
  return validNumericDraft("weight", next) ? next : value;
}
