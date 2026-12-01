export const MAX_DURATION_MINUTES = 120;

export function parseTimeToMinutes(hhmm) {
  if (typeof hhmm !== 'string' || !/^\d{2}:\d{2}$/.test(hhmm)) return null;
  const [hours, minutes] = hhmm.split(':').map(Number);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function checkRoomAvailability({ startMinutes, durationMinutes, nowMinutes, isBlocked, bookings }) {
  if (!Number.isFinite(startMinutes) || startMinutes < 0 || startMinutes >= 1440) {
    return { isAvailable: false, reasonCode: 'INVALID_START_TIME', message: 'Start time must be a valid time within the day (00:00–23:59).' };
  }
  if (startMinutes <= nowMinutes) {
    return { isAvailable: false, reasonCode: 'PAST_START_TIME', message: 'Start time must be in the future (after the current reference time).' };
  }
  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    return { isAvailable: false, reasonCode: 'INVALID_DURATION', message: 'Duration must be greater than 0 minutes (choose between 1 and 120 minutes).' };
  }
  if (durationMinutes > MAX_DURATION_MINUTES) {
    return {
      isAvailable: false,
      reasonCode: 'INVALID_DURATION',
      message: `Booking duration cannot exceed ${MAX_DURATION_MINUTES} minutes (requested: ${durationMinutes} minutes). Please choose a duration between 1 and ${MAX_DURATION_MINUTES} minutes.`
    };
  }
  const endMinutes = startMinutes + durationMinutes;
  if (endMinutes > 1440) {
    return { isAvailable: false, reasonCode: 'EXCEEDS_DAY_BOUNDARY', message: 'Booking must finish before 24:00.' };
  }
  if (isBlocked) {
    return { isAvailable: false, reasonCode: 'ROOM_BLOCKED', message: 'Room is currently blocked by campus administration.' };
  }
  const hasOverlap = bookings.some((b) => startMinutes < b.end && endMinutes > b.start);
  if (hasOverlap) {
    return { isAvailable: false, reasonCode: 'BOOKING_OVERLAP', message: 'Room is unavailable because the requested slot overlaps an existing booking.' };
  }
  return { isAvailable: true, reasonCode: 'AVAILABLE', message: 'Room is available for the requested time slot.' };
}
