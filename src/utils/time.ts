export const TIME_FORMAT_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTimeFormat(time: string): boolean {
  return TIME_FORMAT_REGEX.test(time);
}

export function parseTime(time: string): { hours: number; minutes: number } {
  const [hours, minutes] = time.split(':').map(Number);
  return { hours, minutes };
}

export function timeToMinutes(time: string): number {
  const { hours, minutes } = parseTime(time);
  return hours * 60 + minutes;
}

export function hasOverlap(start1: Date, end1: Date, start2: Date, end2: Date): boolean {
  return start1 < end2 && start2 < end1;
}

export function isWithinOperatingHours(
  startTime: Date,
  endTime: Date,
  openingTime: string,
  closingTime: string
): boolean {
  const startMinutes = startTime.getUTCHours() * 60 + startTime.getUTCMinutes();
  const endMinutes = endTime.getUTCHours() * 60 + endTime.getUTCMinutes();
  const openMinutes = timeToMinutes(openingTime);
  const closeMinutes = timeToMinutes(closingTime);
  return startMinutes >= openMinutes && endMinutes <= closeMinutes;
}

export function isDuringPeakHours(
  startTime: Date,
  peakStart: string | null,
  peakEnd: string | null
): boolean {
  if (!peakStart || !peakEnd) return false;
  const timeMinutes = startTime.getUTCHours() * 60 + startTime.getUTCMinutes();
  return timeMinutes >= timeToMinutes(peakStart) && timeMinutes < timeToMinutes(peakEnd);
}
