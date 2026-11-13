/**
 * Pure utility function to calculate business-hours deadlines.
 * Operates on standard Monday-Friday, 9:00 AM to 5:00 PM (8-hour window) UTC.
 */
export function calculateBusinessHoursTarget(
  startTime: Date,
  hoursNeeded: number,
  workStartHour = 9,
  workEndHour = 17,
): Date {
  const current = new Date(startTime);
  let remainingHours = hoursNeeded;

  while (remainingHours > 0) {
    const day = current.getUTCDay(); // 0 = Sunday, 6 = Saturday

    // Weekend skips
    if (day === 0) {
      current.setUTCDate(current.getUTCDate() + 1);
      current.setUTCHours(workStartHour, 0, 0, 0);
      continue;
    }
    if (day === 6) {
      current.setUTCDate(current.getUTCDate() + 2);
      current.setUTCHours(workStartHour, 0, 0, 0);
      continue;
    }

    const currentHour = current.getUTCHours() + current.getUTCMinutes() / 60;

    // Before start of work
    if (currentHour < workStartHour) {
      current.setUTCHours(workStartHour, 0, 0, 0);
      continue;
    }

    // After end of work
    if (currentHour >= workEndHour) {
      current.setUTCDate(current.getUTCDate() + 1);
      current.setUTCHours(workStartHour, 0, 0, 0);
      continue;
    }

    const availableToday = workEndHour - currentHour;
    if (remainingHours <= availableToday) {
      const minutesToAdd = Math.round(remainingHours * 60);
      current.setUTCMinutes(current.getUTCMinutes() + minutesToAdd);
      remainingHours = 0;
    } else {
      remainingHours -= availableToday;
      current.setUTCDate(current.getUTCDate() + 1);
      current.setUTCHours(workStartHour, 0, 0, 0);
    }
  }

  return current;
}
