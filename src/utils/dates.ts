import {
  differenceInDays,
  endOfDay,
  format,
  isSameDay,
  startOfDay,
  subDays,
} from "date-fns";

/* ------------------ */
/* Formatting helpers */
/* ------------------ */

export function formatDate(date: Date, pattern = "dd MMM yyyy") {
  return format(date, pattern);
}

export function formatShortDate(date: Date) {
  return format(date, "dd MMM");
}

export function formatISODate(date: Date) {
  return format(date, "yyyy-MM-dd");
}

export function formatTime(date: Date) {
  return format(date, "HH:mm");
}

/* ------------------ */
/* Timestamp helpers  */
/* ------------------ */

export function toTimestamp(date: Date): number {
  return date.getTime();
}

export function fromTimestamp(ts: number): Date {
  return new Date(ts);
}

/* ------------------ */
/* Day boundaries     */
/* ------------------ */

export function startOfDayTs(date: Date): number {
  return startOfDay(date).getTime();
}

export function endOfDayTs(date: Date): number {
  return endOfDay(date).getTime();
}

/* ------------------ */
/* Comparisons        */
/* ------------------ */

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return isSameDay(a, b);
}

/* ------------------ */
/* Relative dates     */
/* ------------------ */

export function daysAgo(days: number): Date {
  return subDays(new Date(), days);
}

export function daysBetween(a: Date, b: Date): number {
  return Math.abs(differenceInDays(a, b));
}

/* ------------------ */
/* Chart helpers      */
/* ------------------ */

export function chartLabelFromDate(date: Date) {
  return format(date, "dd MMM");
}
