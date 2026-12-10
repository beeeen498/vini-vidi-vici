// Booking rules for the reservation form.

// times a table can be booked
export const RESERVATION_TIMES = [
  "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00",
];

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// A time can't be booked if it is today and already past (or right now).
// `time` is "HH:MM"; `now` is passed in so the rule can be tested.
export function isTimeInPast(time: string, date: Date | null, now: Date): boolean {
  if (!date || !isSameDay(date, now)) return false;

  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes <= now.getHours() * 60 + now.getMinutes();
}
