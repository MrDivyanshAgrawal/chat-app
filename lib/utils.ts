import { format, isToday, isThisYear } from "date-fns";

export function cn(...inputs: (string | undefined | false | null)[]) {
  return inputs.filter(Boolean).join(" ");
}

export function formatTime(timestamp: number) {
  const date = new Date(timestamp);
  if (isToday(date)) {
    return format(date, "p");
  }
  if (isThisYear(date)) {
    return format(date, "MMM d, p");
  }
  return format(date, "MMM d yyyy, p");
}