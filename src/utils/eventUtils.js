// Utility helpers for event state
export function isEventEnded(event) {
  if (!event) return false;
  // explicit flags
  if (event.isRegistrationClosed || event.registrationClosed || event.regClosed)
    return true;

  // possible date fields
  const dateFields = [
    event.endDate,
    event.endsAt,
    event.eventEnd,
    event.eventDate,
    event.event_date,
    event.date,
    event.event_date_time,
  ];
  const d = dateFields.find((x) => x !== undefined && x !== null);
  if (!d) return false;
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return false;

  // If the source was a plain YYYY-MM-DD date string, treat end of day as cutoff
  if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
    dt.setHours(23, 59, 59, 999);
  }

  return dt < new Date();
}

export default { isEventEnded };
